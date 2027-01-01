#!/usr/bin/env python3
"""Writes docs/SETTINGS.md: upstream's settings beside what app/src/settings.blood reads.

    python3 -I scripts/settings.py <checkout of microsoft/vscode>

The checkout is at the commit named in docs/UPSTREAM-AUDIT.md. Only `src/vs` and `extensions/git`
are read, and nothing in it is run."""
import json, os, re, sys
found = {}
PREFIX = re.compile(r'^(editor|files|search|explorer|workbench|window|git|scm|problems|debug|breadcrumbs|zenMode)\.[A-Za-z0-9_.\-]+$')
TOK = re.compile(r'''\s+|//[^\n]*|/\*.*?\*/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|[A-Za-z_$][A-Za-z0-9_$]*|\d+(?:\.\d+)?|\.\.\.|=>|===|!==|==|!=|\?\?|\?\.|&&|\|\||.''', re.S)
def tokens(s):
    out, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c == '`':
            j, depth = i + 1, 0
            while j < n and not (s[j] == '`' and depth == 0):
                if s[j] == '\\': j += 1
                elif s.startswith('${', j): depth += 1; j += 1
                elif s[j] == '}' and depth: depth -= 1
                j += 1
            out.append(s[i:j+1]); i = j + 1; continue
        if c == '/' and s[i:i+2] not in ('//', '/*') and (not out or out[-1] in ('(', ',', '=', ':', '[', '!', '&&', '||', '?', '{', '}', ';', 'return', '=>')):
            j, cls = i + 1, False
            while j < n and s[j] != '\n' and (cls or s[j] != '/'):
                if s[j] == '\\': j += 1
                elif s[j] == '[': cls = True
                elif s[j] == ']': cls = False
                j += 1
            out.append(s[i:j+1]); i = j + 1; continue
        m = TOK.match(s, i)
        t = m.group(0); i = m.end()
        if not (t.isspace() or t.startswith('//') or t.startswith('/*')): out.append(t)
    return out
def pairs(t):
    st, m = [], {}
    for i, x in enumerate(t):
        if x in '([{' and len(x) == 1: st.append(i)
        elif x in ')]}' and len(x) == 1 and st: m[st.pop()] = i
    return m
def unq(x): return x[1:-1] if len(x) > 1 and x[0] in '\'"`' else None
def props(t, m, a):
    """name -> (start, end) of the values in the object opening at a"""
    out, i, b = {}, a + 1, m.get(a, a)
    while i < b:
        k = unq(t[i]) or t[i]; j = i + 1
        if t[i] == '[': j = m[i] + 1; k = ''.join(t[i:j])
        if j < b and t[j] == ':':
            s = e = j + 1
            while e < b and t[e] != ',': e = m[e] + 1 if t[e] in ('(', '[', '{') else e + 1
            out[k] = (s, e); i = e + 1
        else:
            while i < b and t[i] != ',': i = m[i] + 1 if t[i] in ('(', '[', '{') else i + 1
            i += 1
    return out
def text(t, s, e):
    out = ''
    for x in t[s:e]:
        if out and (out[-1] in ',:' or x in ('?', '&&', '||', '===', '!==', '=>') or out.endswith(('?', '&&', '||', '===', '!==', '=>'))): out += ' '
        out += x
    return out
def upstream(root):
    files = []
    for base, dirs, names in os.walk(os.path.join(root, 'src/vs')):
        dirs[:] = sorted(d for d in dirs if d not in ('test', 'agentHost', 'sessions'))
        files += [os.path.join(base, f) for f in sorted(names) if f.endswith('.ts') and not f.endswith('.d.ts')]
    consts, src = {}, {}
    for f in files:
        s = open(f, encoding='utf-8').read(); src[f] = s
        for a, b in re.findall(r'\b(?:const|readonly)\s+([A-Za-z_]\w*)(?:\s*:\s*string)?\s*=\s*\'([\w.\-]+)\'', s): consts.setdefault(a, set()).add(b)
        for e, body in re.findall(r'\benum\s+(\w+)\s*\{([^}]*)\}', s):
            for a, b in re.findall(r'(\w+)\s*=\s*\'([\w.\-]+)\'', body): consts.setdefault(e + '.' + a, set()).add(b)
    found.clear()
    def add(name, t, m, a, f, defaults, root):
        p = props(t, m, a)
        if not ({'type', 'default', 'enum', 'anyOf', 'oneOf'} & set(p)): return
        d = text(t, *p['default']) if 'default' in p else None
        if d and defaults:
            r = re.fullmatch(r'defaults\.(\w+)', d)
            if r and r.group(1) in defaults: d = defaults[r.group(1)]
        v = {'default': d, 'file': os.path.relpath(f, root)}
        for k in ('type', 'enum', 'minimum', 'maximum', 'scope', 'restricted', 'included'):
            if k in p: v[k] = text(t, *p[k])
        found.setdefault(name, v)
    for f in files:
        s = src[f]
        if not re.search(r'registerConfiguration|ConfigurationExtensions|IConfigurationNode|IConfigurationPropertySchema|new Editor\w*Option', s): continue
        t = tokens(s); m = pairs(t)
        local = {}
        for a, b in re.findall(r'\bconst\s+([A-Za-z_]\w*)\s*=\s*\'([\w.\-]+)\'', s): local[a] = b
        defs = []  # (token index, {name: text})
        for i in range(len(t) - 3):
            if t[i] == 'const' and t[i+1] == 'defaults':
                j = i + 2
                while j < len(t) and t[j] != '=' and j < i + 12: j += 1
                if t[j] == '=' and t[j+1] == '{': defs.append((i, {k: text(t, *v) for k, v in props(t, m, j+1).items()}))
        def near(i):
            c = [d for at, d in defs if at < i]
            return c[-1] if c else {}
        for i in range(len(t) - 2):
            name = None; j = i + 1
            k = unq(t[i])
            if k is not None: name = k
            elif t[i] == '[' and i in m:
                key = ''.join(t[i+1:m[i]]); j = m[i] + 1
                got = consts.get(key) or consts.get('.'.join(key.split('.')[-2:]))
                name = local.get(key) or (min(got) if got else None)
            if not (name and PREFIX.match(name) and j + 1 < len(t) and t[j] == ':'): continue
            if t[j+1] == '{': add(name, t, m, j+1, f, near(i), root)
            elif t[j+1].endswith('Schema'):
                for a in range(i):
                    if t[a] == 'const' and t[a+1] == t[j+1]:
                        b = a + 2
                        while t[b] != '=': b += 1
                        if t[b+1] == '{': add(name, t, m, b+1, f, {}, root)
        # Editor options that name themselves.
        if f.endswith('editorOptions.ts'):
            for i in range(len(t) - 4):
                if t[i] == '(' and i in m and t[i+1] == 'EditorOption' and t[i+2] == '.':
                    j = i
                    args, s0, e = [], j + 1, j + 1
                    while e < m[j]:
                        if t[e] == ',': args.append((s0, e)); s0 = e + 1; e += 1
                        else: e = m[e] + 1 if t[e] in ('(', '[', '{') else e + 1
                    if s0 < e: args.append((s0, e))
                    if len(args) < 3: continue
                    nm = unq(t[args[1][0]])
                    if not nm: continue
                    last = args[-1][0]
                    if t[last] != '{' and len(args) < 5: p = {}
                    p = props(t, m, last) if t[last] == '{' else {}
                    if any(unq(k) or k.startswith('editor.') for k in p if 'editor.' in k): continue
                    listed = bool({'description', 'markdownDescription', 'type', 'enum'} & set(p))
                    v = {'default': text(t, *args[2]), 'file': os.path.relpath(f, root)}
                    if not listed: v['listed'] = False
                    if 'enum' in p: v['enum'] = text(t, *p['enum'])
                    elif len(args) > 3 and t[args[3][0]] == '[': v['enum'] = text(t, *args[3])
                    kind = t[i-1]
                    if 'Int' in kind and len(args) > 4: v['minimum'], v['maximum'] = text(t, *args[3]), text(t, *args[4])
                    found.setdefault('editor.' + nm, v)
    for pkg in ('extensions/git', 'extensions/git-base'):
        p = os.path.join(root, pkg, 'package.json')
        if not os.path.exists(p): continue
        j = json.load(open(p))
        c = j['contributes'].get('configuration', [])
        for node in (c if isinstance(c, list) else [c]):
            for name, x in node.get('properties', {}).items():
                if PREFIX.match(name):
                    v = {'default': json.dumps(x.get('default')), 'file': pkg + '/package.json'}
                    for k in ('type', 'enum', 'minimum', 'maximum', 'scope'):
                        if k in x: v[k] = json.dumps(x[k])
                    if name in j.get('capabilities', {}).get('untrustedWorkspaces', {}).get('restrictedConfigurations', []): v['restricted'] = 'true'
                    found[name] = v
    return found

COMMIT = '2b340e82846db589c2575b1aee8aa9edb49c1479'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Read, but not all of it does what upstream does.
PARTLY = {
    'workbench.shadows': 'Shadows fall from the title bar and the activity bar only, not from tabs or the panel onto the editor.',
    'window.commandCenter': 'No back and forward arrows beside it and no hover; where Linux and Windows have no painted menu strip (a compact or hidden menu bar) there is no command center.',
    'window.confirmBeforeClose': 'The question has no "Do not ask me again" box.',
    'window.confirmSaveUntitledWorkspace': 'The question has no "Always discard untitled workspaces" box.',
    'window.newWindowDimensions': 'Only the Mac tells where a window is, so elsewhere "inherit" and "offset" give the size alone; "maximized" sizes the window to the free screen rather than maximizing it.',
    'window.restoreFullscreen': 'One choice for all windows, that of the last one closed, and not kept when the window is killed.',
    'window.clickThroughInactive': 'The click is told apart by coming within 100 ms of the window getting the keyboard; not tried on a real window.',
    'window.autoDetectColorScheme': "A change of the system's colours is noticed when the window gets the keyboard or within 30 seconds, not at once.",
    'window.autoDetectHighContrast': "A change is noticed when the window gets the keyboard or within 30 seconds; on Windows, light or dark goes by the apps' theme.",
    'window.systemColorTheme': 'What the system is set to is looked up when the window gets the keyboard or within 30 seconds of a change.',
    'workbench.reduceMotion': "On Windows the system's choice is not read, and a change elsewhere takes up to 30 seconds to be noticed.",
    'editor.dropIntoEditor.enabled': 'Only files dragged from the explorer can be dropped into text, not ones from other programs.',
    'editor.foldingStrategy': "A server's `workspace/foldingRange/refresh` is not heeded: its ranges are asked for again only after an edit.",
    'editor.foldingImportsByDefault': 'A file closed and opened again has its imports closed again, even if they were left open.',
    'editor.wordWrapIndicator': "The theme's `editorWordWrapIndicator.foreground` is not read: the arrow has the colour of blanks.",
    'editor.minimap.showMarkSectionHeaders': 'Whether a `MARK:` is in a comment goes by the quick colouring, which may miss a block comment opened far above.',
    'editor.minimap.markSectionHeaderRegex': "The expression is run by PCRE, whose syntax differs from JavaScript's in places.",
    'editor.guides.bracketPairs': "Pairs that open more than 500 lines above the view aren't drawn, and a theme's `editorBracketPairGuide` colours aren't read.",
    'editor.fontWeight': 'Only four weights (regular, medium, semibold and bold), so lighter ones are drawn regular, and one weight for every language.',
    'editor.fontLigatures': 'Only macOS turns ligatures and other font features on or off, and one setting holds for every language.',
    'editor.letterSpacing': 'One value for every language.',
    'editor.fullwidthCharacterWidth': '`font` still gives a full-width character two columns, and `twoCells` centres it as if its glyph were one em wide.',
    'editor.roundedSelection': "High-contrast themes round selections too, and the first row in view is taken as a selection's first.",
    'editor.cursorSmoothCaretAnimation': '`explicit` glides for every move that leaves the text as it was, not only those the keyboard or mouse made.',
    'editor.smoothScrolling': 'Only the wheel and scrolling that follows the cursor glide; jumps by scroll bar, minimap and folding do not.',
    'editor.selectionClipboard': "On Linux, as upstream, but what's selected is kept within CodeRed's window rather than in the system's primary selection.",
    'editor.mouseMiddleClickAction': '`openLink` and `ctrlLeftClick` know web addresses and definitions only, with no links from language servers.',
    'editor.scrollOnMiddleClick': "The pointer doesn't change shape to show the direction.",
    'editor.autoClosingComments': 'Only the `/*` and `/**` pairs of C, C++, Java, JavaScript, TypeScript, PHP and Dart, and typing one inside a string or comment closes it too.',
    'editor.autoIndentOnPasteWithinString': 'A string is recognised by the colouring of the line the paste starts or ends on.',
    'editor.doubleClickSelectsBlock': 'Brackets in strings and comments count, and a string is recognised by its colouring.',
    'editor.language.colorizedBracketPairs': 'Pairs of more than one character, such as `begin` and `end`, are left out.',
    'editor.largeFileOptimizations': "CodeRed's limits for large files turn off wrapping, folding, sticky lines and symbols, not colouring.",
    'editor.tabFocusMode': 'Tab only goes to the side bar or the panel, not through every control.',
    'editor.accessibilityPageSize': 'A page of more than 20,000 bytes is cut round the cursor.',
    'editor.unusualLineTerminators': 'Looked for when a file is opened and after a paste, not after other edits.',
    'git.branchProtection': 'Patterns are matched by the CodeRed glob matcher, which has no extglobs, and no extension can add protected branches.',
    'explorer.autoRevealExclude': 'A [set] in a pattern matches ASCII characters only, and braces expand to at most 64 patterns.',
    'zenMode.silentNotifications': 'Errors still show, but they are told from other messages by their wording, so some may be misjudged.',
    'breadcrumbs.showEditorType': 'The picker covers built-in editors only, and a comparison has no Set Default (Diff Only).',
    'editor.suggest.showInlineDetails': 'There is no separate details pane, so turning inline details off hides details altogether.',
    'editor.suggest.showStatusBar': 'Shows the Insert, Replace or Select action only; there is no details pane, so no Show More or Show Less.',
    'editor.cursorBlinking': '`smooth`, `phase` and `expand` blink as `blink` does',
    'workbench.tree.indent': 'the explorer only; its folder marks take the room they always did',
    'window.title': '`${remoteName}` and `${folderLocation}` are empty',
    'search.useIgnoreFilesInFindFiles': 'CodeRed has no extension host or `workspace.findFiles` API; the name is read and scoped and `App.find_files_heeds_ignores` mirrors the policy, but no API call uses it',
    'editor.foldingMaximumRegions': 'Nothing says that the limit was reached.',
    'workbench.editor.decorations.badges': 'Only Git status and problem marks decorate tabs; there are no extension decorations.',
    'workbench.editor.decorations.colors': 'Only Git status and problem marks decorate tabs; there are no extension decorations.',
    'workbench.editor.titleScrollbarVisibility': 'In auto the tab and breadcrumb scroll bars show while the pointer is over them and do not fade.',
    'workbench.editor.centeredLayoutFixedWidth': 'The centred column cannot be resized by dragging, so a fixed width is always the initial 900 points.',
    'debug.toolBarLocation': '`commandCenter` shows the floating toolbar, not one beside the command center.',
    'debug.console.fontFamily': 'Rows with characters outside ASCII in a font of your own are wrapped by an estimate.',
    'editor.snippets.codeActions.enabled': 'The light bulb does not show where snippets are all there is.',
    'editor.rename.enablePreview': 'The preview is a list to tick off, not the Refactor Preview view, and file operations cannot be left out of it.',
    'editor.inlayHints.enabled': 'Wrapping does not count the room hints take, and they cannot be clicked or hovered.',
    'editor.inlayHints.fontFamily': 'One family for the window, not one per language.',
    'editor.colorDecorators': 'The squares open no colour picker, wrapping does not count their room, and they keep their own border whatever the theme says.',
    'editor.suggest.preview': 'Only a suggestion that carries straight on from what is typed is shown ahead, and only its first line.',
    'editor.codeLens': 'A lens takes a whole line of its own; only server commands and showing references can be run from one.',
    'editor.codeLensFontSize': 'The row stays a line high, so large letters overlap the text.',
    'editor.codeLensFontFamily': 'One family for the window, not one per language.',
    'editor.linkedEditing': 'Only a language server gives the ranges; there is no Start Linked Editing command and the mark keeps its own red whatever the theme says.',
    'editor.renameOnType': 'As editor.linkedEditing.',
    'editor.links': "Only web and file addresses written in the text; servers' document links are not asked for, and nothing says so on hover.",
    'editor.suggest.insertMode': 'No Shift+Enter or Shift+Tab to accept the other way once.',
    'editor.suggest.localityBonus': 'Brackets in strings and comments count.',
    'editor.definitionLinkOpensInPeek': 'The word is not underlined while the key is held, and the click has no variant that opens to the side.',
    'editor.peekWidgetDefaultFocus': 'The code in a peek has no cursor of its own: with "editor" the arrows scroll it.',
    'editor.gotoLocation.alternativeDefinitionCommand': '`editor.action.revealDefinitionAside` opens in the same group.',
    'scm.workingSets.enabled': "A branch's set is its open files and the one in front, not the arrangement of editor groups.",
    'scm.diffDecorationsGutterAction': 'The change shows as a box over the text with no buttons to revert, stage or go to the next one.',
    'scm.graph.badges': 'The graph has no picker of refs and no base branch, so "filter" shows the checked out branch and the one it follows.',
    'scm.graph.showIncomingChanges': "A row that marks where they are; it doesn't open to show the changed files.",
    'scm.graph.showOutgoingChanges': "A row that marks where they are; it doesn't open to show the changed files.",
    'git.blame.editorDecoration.enabled': "Only the focused editor's working file; staged and compared texts have no blame, and the hover has no avatar, statistics actions or links.",
    'git.blame.editorDecoration.template': 'Emoji shortcodes in a subject are left as written, and dates are written year-month-day rather than by locale.',
    'git.blame.statusBarItem.enabled': "Clicking the item doesn't open the commit.",
    'git.blame.statusBarItem.template': 'Emoji shortcodes in a subject are left as written, and dates are written year-month-day rather than by locale.',
    'scm.repositories.selectionMode': 'There is one message box and commit button, for the chosen repository; a line of another one switches to it.',
    'scm.repositories.visible': '0 shows every repository rather than letting the list be resized.',
    'scm.repositories.explorer': 'Lists branches, tags and the latest stash of the chosen repository; no worktrees or remote branches, and only checkout and pop act on them.',
    'git.openRepositoryInParentFolders': 'A parent repository whose folder is not trusted is not offered; open and trust that folder instead.',
    'git.detectWorktrees': "A worktree outside the window's folders is listed only if its folder is trusted.",
    'git.branchRandomName.enable': "The word lists are CodeRed's own, and shorter; a new name is asked for with a row of the list.",
    'git.branchRandomName.dictionary': "The word lists are CodeRed's own, and shorter.",
    'git.defaultCloneDirectory': 'Fills in the folder typed in a box; there is no folder dialog.',
    'git.worktreeSymlinkFolders': 'On Windows a symbolic link is made, not a junction, so it needs the right to make one.',
    'git.useEditorAsCommitInput': 'Git fills the editor and CodeRed commits the file once it is closed, so a pre-commit hook runs then and prepare-commit-msg runs twice.',
    'git.showActionButton': 'The button has no Continue form during a merge or rebase, and its menu has no Commit (Amend).',
    'git.closeDiffOnOperation': 'A comparison with the file itself on the right turns back into the file rather than closing.',
    'git.supportCancellation': 'Cancel is in the Source Control view and the command palette, not in a notification.',
    'search.searchEditor.reusePriorSearchConfiguration': 'What the prior search editor had is remembered until the window closes, not across restarts.',
    'problems.defaultViewMode': 'The table has no quick-fix light bulb, code links or column resizing, and does not interleave two servers problems for one file by place.',
    'search.defaultViewMode': 'Folder rows of the tree cannot be replaced, and the tree does not follow search.sortOrder.',
    'workbench.list.defaultFindMode': 'Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders.',
    'workbench.list.defaultFindMatchType': 'Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders.',
    'workbench.list.keyboardNavigation': 'Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders.',
    'workbench.list.typeNavigationMode': 'Only the explorer goes to names by typing.',
    'workbench.list.multiSelectModifier': 'Only the explorer selects several rows; the Open Editors and Source Control views do not.',
    'workbench.tree.collapseRecursive': 'Only the explorer folds recursively, by this setting or by Alt.',
    'workbench.list.scrollByPage': 'The debug console, the breadcrumbs lists, the references beside a peek and the Source Control graph and timeline do not follow it.',
    'workbench.list.smoothScrolling': 'The debug console, the breadcrumbs lists, the references beside a peek and the Source Control graph and timeline do not follow it.',
    'workbench.list.horizontalScrolling': 'Only the explorer scrolls sideways, and it shows no horizontal scroll bar.',
    'workbench.tree.renderIndentGuides': 'Only the explorer draws indent guides.',
    'workbench.tree.enableStickyScroll': 'Only the explorer keeps folders at the top.',
    'workbench.tree.stickyScrollMaxItemCount': 'Only the explorer keeps folders at the top.',
    'explorer.compactFolders': 'Folders merged into one row cannot be chosen one by one, and they stay merged when a screen reader is in use.',
    'workbench.localHistory.enabled': 'Remote files are not kept, and there is no Timeline view: entries are reached from the Local History commands.',
    'workbench.externalBrowser': "Taken from the user's settings only, never a workspace's, trusted or not; a browser that starts and then fails is not noticed, so the system's does not take over.",
    'workbench.panel.showLabels': 'With it off, the pictures have no hover that names them.',
    'workbench.secondarySideBar.showLabels': 'The secondary side bar holds the Chat view only, so only its title changes, and the picture has no hover that names it.',
    'workbench.view.alwaysShowHeaderActions': "Only the explorer's folder header hides its buttons; other views' header buttons always show.",
    'workbench.layoutControl.type': "The layout button opens a list of the layout commands in the command box, not upstream's dropdown or Customize Layout picker with its toggles.",
    'workbench.startupEditor': 'The Welcome page is the start screen, not an editor tab, so the first file opened takes its place; `readme` opens the file as text, not a preview; `terminal` opens in the panel, not in the editor area, and only in a trusted folder.',
    'workbench.tips.enabled': 'The commands offered are not shuffled, and Open Recent is left out, as CodeRed has no such command.',
    'workbench.secondarySideBar.defaultVisibility': 'The secondary side bar holds the Chat view only; while the setting is not set and no agent is configured it stays closed, and a new installation does not show it in an empty window.',
    'workbench.secondarySideBar.forceMaximized': 'The secondary side bar holds the Chat view only, and the setting takes effect at startup and when the last editor closes, not the moment it is changed.',
    'workbench.commandPalette.showAskInChat': 'Offered whenever an agent is configured, not only with natural language search; what is half written in the Chat view is kept.',
    'workbench.settings.editor': 'The settings editor lists only the settings CodeRed reads, in groups by name with no Commonly Used, language filter, reset or gear menu; objects and lists are changed in the file; a workspace file has no tab of its own.',
    'workbench.settings.settingsSearchTocBehavior': "The table of contents is CodeRed's own, one level of groups by name.",
    'workbench.settings.alwaysShowAdvancedSettings': "Off by default, as in upstream's stable build; only the settings CodeRed reads are listed.",
    'workbench.settings.openDefaultSettings': "The defaults and the user's file are two editor groups, not one split editor, and list only the settings CodeRed reads; defaults that differ between systems or are made by code are left out.",
    'workbench.settings.useSplitJSON': "The defaults and the user's file are two editor groups, not one split editor, and list only the settings CodeRed reads.",
    'workbench.settings.applyToAllProfiles': 'Set in settings.json only: the settings editor has no "Apply Setting to all Profiles" item, and language blocks are not shared.',
    'workbench.settings.openDefaultKeybindings': "The default shortcuts file lists CodeRed's own commands and keys, without `when` conditions or the list of unbound commands.",
    'files.simpleDialog.enable': 'The picker has no OK button, and saving does not start with the file name selected.',
    'files.autoGuessEncoding': "CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text.",
    'files.candidateGuessEncodings': "CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text.",
    'files.simpleDialog.selectInitialPath': '`auto` never selects: CodeRed is not told whether a screen reader is on.',
    'debug.console.filters': 'A preset matches text with `*`, but not by camel-case initials.',
    'debug.inlineValues': 'Pointing at a value that was cut short does not show it whole.',
    'debug.allowBreakpointsEverywhere': 'There are no debugger extensions to say which languages take breakpoints; a fixed list of programming languages does.',
    'debug.autoExpandLazyVariables': '`auto` never expands: CodeRed is not told whether a screen reader is on.',
    'workbench.editor.navigationScope': 'Places in notebooks are remembered by file, not by cell and line.',
    'workbench.editor.mouseBackForwardToNavigate': 'Mouse buttons 4 and 5 reach CodeRed on macOS only.',
    'workbench.editor.autoLockGroups': 'Only the text editor (`default`) and the notebook editor exist to be listed.',
    'workbench.editor.editorActionsLocation': 'The actions are Split, Unlock and a More Actions menu (Close All, Close Saved, Lock Group), and in the title bar they are missing where no title bar shows.',
    'workbench.editor.newTabButton': 'Its menu has the text file and Markdown entries; CodeRed has no chat editor or integrated browser.',
    'workbench.editor.splitOnDragAndDrop': 'Applies to tabs and files from the explorer: a whole group cannot be dragged.',
    'workbench.editor.dragToOpenWindow': 'Only a saved file can be dragged out, and it opens in a new window, not where it is dropped or in a window under the pointer.',
    'workbench.editor.newWindowDimensions': 'Maximized windows on macOS only, and only a saved file can be moved or copied into a new window.',
    'workbench.editor.empty.hint': 'The one-line hint is not in italics, and its "don\'t show" acts at once, without a menu.',
    'workbench.editor.experimental.emptyEditorHintActions': 'The list has no New Chat Editor entry.',
    'workbench.editor.languageDetection': 'A hand-written guesser of sixteen languages stands in for the model upstream uses, and notebook cells are not detected.',
    'workbench.editor.historyBasedLanguageDetection': "History is the languages open since CodeRed started, and the guesser is not upstream's model.",
    'workbench.editor.preferHistoryBasedLanguageDetection': "History is the languages open since CodeRed started, and the guesser is not upstream's model.",
    'workbench.editor.languageDetectionHints': 'Notebook cells have no hint, so `notebookEditors` does nothing.',
    'workbench.editorAssociations': 'Only the text editor (`default`) and the notebook editor can be named.',
    'workbench.editor.defaultBinaryEditor': 'Only `default` and `jupyter-notebook` open a binary file without asking, and the question is a dialog, not a page in the editor.',
    'workbench.editorLargeFileConfirmation': 'The question is a dialog, not a page in the editor, and comparisons and remote files do not ask.',
}
# Where CodeRed has nothing for the setting to act on: a name or a prefix ending in a dot, and why.
NA = [
    ('editor.experimental', 'VS Code\'s own experiments'),
    ('editor.editContext', 'a browser input method'),
    ('editor.textMateWebAssembly', 'there is no browser or WebAssembly'),
    ('editor.inlineSuggest.', 'no inline (AI) completions'),
    ('editor.dirtyDiff.useDiffPackage', 'VS Code\'s own choice of code'),
    ('editor.minimalEdits.useDiffPackage', 'VS Code\'s own choice of code'),
    ('editor.accessibilitySupport', 'screen readers are told through the system, always'),
    ('editor.renderRichScreenReaderContent', 'a browser matter'),
    ('editor.experimentalGpuAcceleration', 'the whole window is drawn by the GPU already'),
    ('editor.experimentalWhitespaceRendering', 'a browser matter'),
    ('window.nativeTabs', 'each window is a process of its own'),
    ('window.titleBarStyle', 'the window has one style of title bar'),
    ('window.menuStyle', 'menus are the system\'s on a Mac and painted elsewhere'),
    ('window.dialogStyle', 'questions are always painted'),
]
# Defaults the source gives by name.
NAMED = {
    'EDITOR_MODEL_DEFAULTS.tabSize': '4', 'EDITOR_MODEL_DEFAULTS.insertSpaces': 'true', 'EDITOR_MODEL_DEFAULTS.detectIndentation': 'true',
    'EDITOR_MODEL_DEFAULTS.trimAutoWhitespace': 'true', 'EDITOR_MODEL_DEFAULTS.largeFileOptimizations': 'true',
    'EDITOR_MODEL_DEFAULTS.bracketPairColorizationOptions.enabled': 'true',
    'EDITOR_MODEL_DEFAULTS.bracketPairColorizationOptions.independentColorPoolPerBracketType': 'false',
    'EDITOR_FONT_DEFAULTS.fontSize': '12 on macOS, else 14', 'EDITOR_FONT_DEFAULTS.lineHeight': '0', 'EDITOR_FONT_DEFAULTS.fontWeight': 'normal',
    'EDITOR_FONT_DEFAULTS.fontFamily': 'by platform',
    'TextEditorCursorBlinkingStyle.Blink': 'blink', '{renderType: RenderLineNumbersType.On, renderFn: null}': 'on',
    'USUAL_WORD_SEPARATORS': 'the usual separators', 'isWeb ? AutoSaveConfiguration.AFTER_DELAY: AutoSaveConfiguration.OFF': 'off',
    "isWeb ? 'compact': 'classic'": 'classic', 'defaultWindowTitle': 'by platform', 'ThemeSettingDefaults.FILE_ICON_THEME': 'Seti',
    '(platform.isLinux ? \'dimmed\': \'on\')as\'off\'|\'on\'|\'dimmed\'': 'dimmed on Linux, else on',
    'isWeb ? ThemeSettingDefaults.COLOR_THEME_LIGHT: ThemeSettingDefaults.COLOR_THEME_DARK': 'the dark theme', 'EDITOR_FONT_DEFAULTS.letterSpacing': '0 on macOS, else 0',
}

def read_by_codered():
    source = open(os.path.join(HERE, 'app/src/settings.blood'), encoding='utf-8').read()
    names = set()
    for list_name in ('PER_LANGUAGE', 'OVERALL'):
        at = source.index('priv const ' + list_name)
        names |= set(re.findall(r'"([^"]+)"', source[at:source.index('\n', at)]))
    return names

# Registered by code the extractor doesn't follow; read from it by hand.
BY_HAND = {'files.hotExit': 'onExit', **{'editor.gotoLocation.multiple' + k: 'peek' for k in ('Declarations', 'Definitions', 'Implementations', 'References', 'TypeDefinitions')}}

def shown(d):
    if d is None: return ''
    d = NAMED.get(d, d)
    # `'off' as 'off' | 'on'`
    d = re.sub(r"^('[^']*')as.*$", r'\1', d)
    if len(d) > 1 and d[0] in '\'"' and d[-1] == d[0]: d = d[1:-1] or '""'
    if len(d) > 34: d = 'an object' if d.startswith('{') else 'see source'
    return d.replace('|', '\\|')

def why_not(name):
    for at, why in NA:
        if name == at or (at.endswith('.') and name.startswith(at)) or (at == 'editor.experimental' and name.startswith(at + '.')): return why
    return None

def main(root):
    up = upstream(root)
    have = {n for n in read_by_codered() if PREFIX.match(n)}
    names = sorted(n for n in up if n in have or up[n].get('listed') is not False)
    missing = sorted(have - set(up))
    state = {}
    for n in names + missing:
        state[n] = ('partly' if n in PARTLY else 'supported') if n in have else ('na' if why_not(n) else 'no')
    spaces = sorted({n.split('.')[0] for n in state})
    out = ['# Settings', '',
        'VS Code\'s settings for what CodeRed has, beside what CodeRed reads. Made by `scripts/settings.py` from `microsoft/vscode` at `%s` and `app/src/settings.blood`; don\'t edit it by hand.' % COMMIT, '',
        '"Supported" means the name is read in every layer. Entries are only as checked as their tests and `docs/compat/features.json`; "partly" lists the differences known. A setting that is not here as supported or partly is reported as unused.', '',
        'Not covered: `terminal.integrated.*`, `task.*`, and settings of extensions other than Git.', '',
        '| Namespace | Supported | Partly | Not yet | Doesn\'t apply |', '|---|---|---|---|---|']
    count = lambda ns, s: sum(1 for n in state if state[n] == s and (ns is None or n.split('.')[0] == ns))
    for ns in spaces: out.append('| `%s` | %d | %d | %d | %d |' % (ns, count(ns, 'supported'), count(ns, 'partly'), count(ns, 'no'), count(ns, 'na')))
    out.append('| All | %d | %d | %d | %d |' % tuple(count(None, s) for s in ('supported', 'partly', 'no', 'na')))
    default = lambda n: shown(up[n].get('default')) if n in up else BY_HAND.get(n, '?')
    out += ['', '## Partly', '', '| Setting | Default | What differs |', '|---|---|---|']
    out += ['| `%s` | %s | %s |' % (n, default(n), PARTLY[n]) for n in sorted(state) if state[n] == 'partly']
    out += ['', '## Doesn\'t apply', '', '| Setting | Why |', '|---|---|']
    out += ['| `%s` | %s |' % (n, why_not(n)) for n in sorted(state) if state[n] == 'na']
    for title, want in (('Supported', 'supported'), ('Not yet', 'no')):
        out += ['', '## ' + title]
        for ns in spaces:
            some = [n for n in sorted(state) if state[n] == want and n.split('.')[0] == ns]
            if not some: continue
            out += ['', '### %s' % ns, '', '| Setting | Default |', '|---|---|']
            out += ['| `%s` | %s |' % (n, default(n)) for n in some]
    open(os.path.join(HERE, 'docs/SETTINGS.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    missing = [n for n in missing if n not in BY_HAND]
    if missing: print('read here but not found upstream:', ', '.join(missing))
    print('supported %d, partly %d, not yet %d, does not apply %d' % tuple(count(None, s) for s in ('supported', 'partly', 'no', 'na')))

main(sys.argv[1])
