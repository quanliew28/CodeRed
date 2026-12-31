// Adds our items to the menu bar the toolkit builds. Everything runs on the main thread.
//
// The menus, one line each: "=Title" starts a menu, "-" is a line between items, and
// "number<TAB>flags<TAB>modifiers<TAB>key<TAB>label" is an item. Flags: 1 off, 2 ticked.
// Modifiers: 1 Command, 2 Shift, 4 Option, 8 Control. "=App" is the program's own menu. Items for a
// menu that is there already go after what it holds.
#import <AppKit/AppKit.h>
#include <stdint.h>

@interface CodeRedMenus : NSObject <NSMenuDelegate>
@property(strong) NSMutableArray<NSNumber *> *chosen;
@end

@interface CodeRedItem : NSMenuItem
@property(copy) NSString *shownKey;
@property NSEventModifierFlags shownMods;
@end
@implementation CodeRedItem
@end

@implementation CodeRedMenus
- (void)codeRedPick:(NSMenuItem *)item {
    [self.chosen addObject:@(item.tag)];
    // Wakes the window's loop, which would otherwise find out at its next look round.
    NSEvent *wake = [NSEvent otherEventWithType:NSEventTypeApplicationDefined location:NSZeroPoint modifierFlags:0
                                      timestamp:0 windowNumber:0 context:nil subtype:0 data1:0 data2:0];
    if (wake) [NSApp postEvent:wake atStart:NO];
}
// The editor decides what keys mean: Cmd+S after Cmd+K is another command. A menu would run its
// item first, so shortcuts are on the items only while the menu is open, to be read.
- (void)show:(NSMenu *)menu keys:(BOOL)on {
    for (NSMenuItem *i in menu.itemArray) {
        if (![i isKindOfClass:[CodeRedItem class]]) continue;
        CodeRedItem *c = (CodeRedItem *)i;
        c.keyEquivalentModifierMask = on ? c.shownMods : 0;
        c.keyEquivalent = on ? c.shownKey : @"";
    }
}
- (void)menuWillOpen:(NSMenu *)menu { [self show:menu keys:YES]; }
- (void)menuDidClose:(NSMenu *)menu { [self show:menu keys:NO]; }
@end

static CodeRedMenus *g_menus;

static NSMenu *menu_named(NSMenu *bar, NSString *name) {
    if ([name isEqualToString:@"App"]) return bar.itemArray.firstObject.submenu;
    for (NSMenuItem *top in bar.itemArray) if ([top.submenu.title isEqualToString:name]) return top.submenu;
    return nil;
}

// Returns 1 once the menus are up, 0 when there's no menu bar yet.
int32_t codered_menubar_set(const uint8_t *spec, size_t len) {
    if (![NSThread isMainThread]) return 0;
    NSMenu *bar = NSApp.mainMenu;
    if (!bar || !spec) return 0;
    NSString *text = [[NSString alloc] initWithBytes:spec length:len encoding:NSUTF8StringEncoding];
    if (!text) return 0;
    if (!g_menus) { g_menus = [CodeRedMenus new]; g_menus.chosen = [NSMutableArray array]; }
    // Take out what an earlier call put in.
    for (NSMenuItem *top in bar.itemArray)
        for (NSMenuItem *i in top.submenu.itemArray.copy)
            if ([i isKindOfClass:[CodeRedItem class]] || [i.representedObject isEqual:@"codered"]) [top.submenu removeItem:i];
    NSMenu *menu = nil;
    NSInteger at = 0;
    for (NSString *line in [text componentsSeparatedByString:@"\n"]) {
        if ([line hasPrefix:@"="]) {
            NSString *name = [line substringFromIndex:1];
            menu = menu_named(bar, name);
            if (!menu) {
                menu = [[NSMenu alloc] initWithTitle:name];
                NSMenuItem *top = [[NSMenuItem alloc] initWithTitle:name action:nil keyEquivalent:@""];
                top.submenu = menu;
                // In the order they come: after the menu named before, and Window stays last.
                NSInteger place = bar.numberOfItems;
                for (NSInteger k = 0; k < bar.numberOfItems; k++) {
                    NSString *t = [bar itemAtIndex:k].submenu.title;
                    if ([name isEqualToString:@"File"] && [t isEqualToString:@"Edit"]) { place = k; break; }
                    if ([name isEqualToString:@"Selection"] && [t isEqualToString:@"View"]) { place = k; break; }
                    if ([t isEqualToString:@"Window"]) { place = k; break; }
                }
                [bar insertItem:top atIndex:place];
            }
            if (!menu.delegate) menu.delegate = g_menus;
            at = [name isEqualToString:@"App"] ? 0 : menu.numberOfItems;
            continue;
        }
        if (!menu || line.length == 0) continue;
        if ([line isEqualToString:@"-"]) {
            NSMenuItem *gap = [NSMenuItem separatorItem];
            gap.representedObject = @"codered";
            [menu insertItem:gap atIndex:at++];
            continue;
        }
        NSArray<NSString *> *part = [line componentsSeparatedByString:@"\t"];
        if (part.count != 5) continue;
        int flags = part[1].intValue, mods = part[2].intValue;
        CodeRedItem *item = [[CodeRedItem alloc] initWithTitle:part[4] action:@selector(codeRedPick:) keyEquivalent:@""];
        item.target = g_menus;
        item.tag = part[0].integerValue;
        item.state = (flags & 2) ? NSControlStateValueOn : NSControlStateValueOff;
        if (flags & 1) item.action = nil; // An item without an action is greyed out.
        item.shownKey = part[3];
        item.shownMods = ((mods & 1) ? NSEventModifierFlagCommand : 0) | ((mods & 2) ? NSEventModifierFlagShift : 0)
                       | ((mods & 4) ? NSEventModifierFlagOption : 0) | ((mods & 8) ? NSEventModifierFlagControl : 0);
        [menu insertItem:item atIndex:at++];
    }
    return 1;
}

// Brings the window to the front, over other programs too.
int32_t codered_menubar_raise(void) {
    [NSApp activateIgnoringOtherApps:YES];
    for (NSWindow *w in NSApp.orderedWindows) {
        if (!w.canBecomeKeyWindow) continue;
        if (w.miniaturized) [w deminiaturize:nil];
        [w makeKeyAndOrderFront:nil];
        return 1;
    }
    return 0;
}

// The oldest choice not yet taken, or 0.
uint32_t codered_menubar_take(void) {
    if (g_menus.chosen.count == 0) return 0;
    uint32_t n = (uint32_t)g_menus.chosen.firstObject.unsignedIntValue;
    [g_menus.chosen removeObjectAtIndex:0];
    return n;
}
