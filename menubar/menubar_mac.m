// Adds our items to the menu bar the toolkit builds. Everything runs on the main thread.
//
// The menus, one line each: "=Title" starts a menu, "-" is a line between items, and
// "number<TAB>flags<TAB>modifiers<TAB>key<TAB>label" is an item. Flags: 1 off, 2 ticked.
// Modifiers: 1 Command, 2 Shift, 4 Option, 8 Control. "=App" is the program's own menu. Items for a
// menu that is there already go after what it holds.
#import <AppKit/AppKit.h>
#import <objc/runtime.h>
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

// Maximizes the window, once there is one.
int32_t codered_menubar_zoom(void) {
    if (![NSThread isMainThread]) return 0;
    for (NSWindow *w in NSApp.orderedWindows) {
        if (!w.canBecomeKeyWindow || !w.visible) continue;
        if (!w.zoomed) [w zoom:nil];
        return 1;
    }
    return 0;
}

// Mouse buttons 4 and 5 and three-finger swipes, which the toolkit doesn't pass on, come out of
// `take` as numbers of their own (NAV_* in app/src/nav_history.blood).
static void note_pointer(uint32_t code) {
    if (!g_menus) { g_menus = [CodeRedMenus new]; g_menus.chosen = [NSMutableArray array]; }
    [g_menus.chosen addObject:@(code)];
    NSEvent *wake = [NSEvent otherEventWithType:NSEventTypeApplicationDefined location:NSZeroPoint modifierFlags:0
                                      timestamp:0 windowNumber:0 context:nil subtype:0 data1:0 data2:0];
    if (wake) [NSApp postEvent:wake atStart:NO];
}

static void watch_pointer(void) {
    static BOOL watching = NO;
    if (watching || ![NSThread isMainThread] || !NSApp) return;
    watching = YES;
    [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskOtherMouseDown | NSEventMaskOtherMouseUp handler:^NSEvent *(NSEvent *e) {
        // Buttons 4 and 5 are numbers 3 and 4 here. Neither may pass for a middle click.
        if (e.buttonNumber != 3 && e.buttonNumber != 4) return e;
        if (e.type == NSEventTypeOtherMouseDown) note_pointer(e.buttonNumber == 3 ? 0x7FFF0001u : 0x7FFF0002u);
        return nil;
    }];
    [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskSwipe handler:^NSEvent *(NSEvent *e) {
        if (e.deltaX != 0) note_pointer(e.deltaX > 0 ? 0x7FFF0003u : 0x7FFF0004u);
        return e;
    }];
}

// The oldest choice not yet taken, or 0.
uint32_t codered_menubar_take(void) {
    watch_pointer();
    if (g_menus.chosen.count == 0) return 0;
    uint32_t n = (uint32_t)g_menus.chosen.firstObject.unsignedIntValue;
    [g_menus.chosen removeObjectAtIndex:0];
    return n;
}

// The toolkit never asks for the arrow: where it should be one, the system keeps whatever was there
// last, and the field that's typed in has an I-beam of its own. So its views ask here instead.
static int g_shape = 0;

static NSCursor *shape_cursor(void) {
    switch (g_shape) {
        case 1: return NSCursor.pointingHandCursor;
        case 2: return NSCursor.IBeamCursor;
        case 3: return NSCursor.resizeLeftRightCursor;
        case 4: return NSCursor.resizeUpDownCursor;
        default: return NSCursor.arrowCursor;
    }
}

static void shape_rects(NSView *view, SEL _cmd) { if (!NSIsEmptyRect(view.bounds)) [view addCursorRect:view.bounds cursor:shape_cursor()]; }
static void shape_update(NSView *view, SEL _cmd, NSEvent *e) { [shape_cursor() set]; }

static Class g_views[2];

static void invalidate_shape(NSView *view) {
    for (int i = 0; i < 2; i++) if (g_views[i] && [view isKindOfClass:g_views[i]]) [view.window invalidateCursorRectsForView:view];
    for (NSView *v in view.subviews) invalidate_shape(v);
}

// 0 arrow, 1 hand, 2 I-beam, 3 across, 4 up and down. 0 when the toolkit's views aren't known.
int32_t codered_menubar_shape(int32_t shape) {
    if (![NSThread isMainThread] || !NSApp) return 0;
    if (!g_views[0]) {
        const char *names[2] = { "UiMetalView", "UiOverlayMetalView" };
        for (int i = 0; i < 2; i++) {
            Class c = objc_getClass(names[i]);
            if (!c) continue;
            g_views[i] = c;
            class_replaceMethod(c, @selector(resetCursorRects), (IMP)shape_rects, "v@:");
            class_replaceMethod(c, @selector(cursorUpdate:), (IMP)shape_update, "v@:@");
        }
    }
    if (!g_views[0]) return 0;
    g_shape = shape;
    for (NSWindow *w in NSApp.windows) {
        NSView *all = w.contentView;
        if (!all || !w.isVisible) continue;
        invalidate_shape(all);
        // At once as well, if the mouse is over this window and no other.
        if ([NSWindow windowNumberAtPoint:NSEvent.mouseLocation belowWindowWithWindowNumber:0] == w.windowNumber && NSPointInRect([all convertPoint:w.mouseLocationOutsideOfEventStream fromView:nil], all.bounds)) [shape_cursor() set];
    }
    return 1;
}
