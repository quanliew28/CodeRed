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
    'workbench.experimental.modernUI': "Off by default, by choice; upstream's is on. Connected panel tabs are drawn as pills, and smaller scroll bars, rounded status items, overlay corners, 28 px section headers, notification row sizes, title bar spacing and the inactive window's shade are not there.",
    'window.density.layout': 'The Layout Density menu and its commands are not there.',
    'workbench.modernUIFrostedGlass': 'Nothing behind is blurred: Blood 0.0.30 has no blur within a window, so pop-ups are only see-through.',
    'workbench.modernUIFrostedGlassOpacity': 'Nothing behind is blurred: Blood 0.0.30 has no blur within a window, so pop-ups are only see-through.',
    'workbench.reduceTransparency': "Only Modern UI's pop-ups are ever see-through, and `auto` asks the Mac and Windows but not Linux; not tried with a real change.",
    'workbench.editor.tabActionReserveSpace': 'With it off, a clean tab under the pointer shows its button over the end of its name rather than growing.',
    'workbench.sash.autoHideGrippers': 'The grips go out at once rather than fading.',
    'workbench.appearanceCustomization.enabled': "One list of eight colours and the icons CodeRed draws stands for upstream's popup (no swatches, custom colour, emoji or name field), and only the panel's terminal list shows them.",
    'workbench.productIconTheme': "Only CodeRed's icons with an upstream counterpart are replaced, where two of upstream's share one of ours only one is used, and woff2 fonts are not read.",
    'window.newWindowDimensions': 'Only the Mac tells where a window is, so elsewhere "inherit" and "offset" give the size alone, and "maximized" sizes the window to the free screen rather than maximizing it.',
    'window.clickThroughInactive': 'The click is told apart by coming within 100 ms of the window getting the keyboard; not tried on a real window.',
    'window.autoDetectColorScheme': 'A change is noticed within a second or two on a Mac and Linux and within 3 seconds on Windows while the window has the keyboard, not tried with a real change.',
    'window.autoDetectHighContrast': "A change is noticed within 3 seconds, not tried with a real one; on Windows light or dark goes by the apps' theme.",
    'window.systemColorTheme': 'What the system is set to is looked up within 3 seconds of a change rather than at once.',
    'workbench.reduceMotion': 'A change is noticed within 3 seconds rather than at once, not tried with a real one.',
    'editor.dropIntoEditor.enabled': 'Only files dragged from the explorer can be dropped into text, not ones from other programs.',
    'editor.minimap.markSectionHeaderRegex': 'The expression is run by PCRE, which refuses a lookbehind of no fixed length.',
    'editor.fontWeight': 'Only four weights (regular, medium, semibold and bold), so lighter ones are drawn regular, and one weight for every language.',
    'editor.fontLigatures': 'Only macOS turns ligatures and other font features on or off, and one setting holds for every language.',
    'editor.fullwidthCharacterWidth': 'The peek, the comparison of two texts, notebook cells and the editor of several changes still give a full-width character two columns.',
    'editor.allowVariableLineHeights': 'A line takes its height once it has been shown; pinned lines, peeks and notebook cells keep the usual one.',
    'editor.allowVariableFonts': "A token theme's `fontSize` is drawn but its `fontFamily` isn't; a line is sized once it has been shown, and pinned lines, peeks, difference views and notebook cells keep one size.",
    'editor.allowVariableFontsInAccessibilityMode': 'As `editor.allowVariableFonts`: `fontSize` only, on lines that have been shown, in editors of one file.',
    'editor.wrappingStrategy': '`advanced` counts a character by columns until it has been on screen and measured; notebook cells always wrap by columns.',
    'editor.selectionClipboard': "On Linux, as upstream, but what's selected is kept within CodeRed's window rather than in the system's primary selection.",
    'editor.scrollOnMiddleClick': "The pointer keeps its shape: Blood's ui.PointerCursor has no all-scroll.",
    'editor.tabFocusMode': 'The panel\'s tabs and its buttons are one stop, and buttons inside a view or the Chat view, other than its box, are not reached by Tab.',
    'editor.accessibilityPageSize': 'A page of more than 20,000 bytes is cut round the cursor.',
    'breadcrumbs.showEditorType': 'The picker covers built-in editors only, and a comparison of pictures has no breadcrumbs, so its Set Default (Diff Only) is under Reopen Editor With.',
    'workbench.tree.indent': 'the explorer only; its folder marks take the room they always did',
    'window.title': '`${folderLocation}` is empty: upstream fills it from a label that a remote or an extension provides',
    'editor.guides.bracketPairs': "The five million past which there are no pair guides counts bytes, not upstream's UTF-16 units, so some long non-ASCII files go without.",
    'editor.suggest.preview': 'Inlay hints, colour squares and other decorations after the cursor are not shown on text a suggestion has taken down in a wrapped line.',
    'editor.codeLens': "A lens can run the server's commands, CodeRed's own and going to places it names; not a command only the server's VS Code extension has.",
    'editor.peekWidgetDefaultFocus': "In a peek's code the keys that move, type, copy, undo and save work; suggestions, find and other editor commands don't.",
    'git.blame.editorDecoration.enabled': "The hover has no avatar and no link to the commit on the web, which upstream's GitHub extension adds.",
    'git.blame.editorDecoration.template': 'Dates are written as upstream writes them for the locales in app/src/locale_dates.blood; others, Pashto, Dzongkha, Assamese and Central Kurdish among them, get year-month-day.',
    'git.blame.statusBarItem.template': 'Dates are written as upstream writes them for the locales in app/src/locale_dates.blood; others, Pashto, Dzongkha, Assamese and Central Kurdish among them, get year-month-day.',
    'git.openRepositoryInParentFolders': 'A parent repository whose folder is not trusted is not offered; open and trust that folder instead.',
    'git.detectWorktrees': "A worktree outside the window's folders is listed only if its folder is trusted.",
    'scm.repositories.selectionMode': "The keyboard reaches another repository's message box only by way of one of its rows, and a merge's ready message is filled in there once it is chosen.",
    'git.branchRandomName.enable': "The word lists are CodeRed's own, and shorter.",
    'git.branchRandomName.dictionary': "The word lists are CodeRed's own, and shorter.",
    'explorer.compactFolders': 'A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows.',
    'workbench.secondarySideBar.defaultVisibility': "While no agent is configured and the setting is not set it stays closed: upstream's Chat view there is GitHub Copilot's, which CodeRed does not have.",
    'search.ripgrep.maxThreads': 'How many files are read at once; the matching stays on one thread, and 0 means one, which is fastest here.',
    'files.autoGuessEncoding': "CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text.",
    'files.candidateGuessEncodings': "CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text.",
    'files.simpleDialog.selectInitialPath': 'A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows.',
    'debug.allowBreakpointsEverywhere': 'There are no debugger extensions to say which languages take breakpoints; a fixed list of programming languages does.',
    'debug.autoExpandLazyVariables': 'A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows.',
    'workbench.editor.mouseBackForwardToNavigate': 'Mouse buttons 4 and 5 reach CodeRed on macOS only.',
    'workbench.editor.newTabButton': 'Its menu has the text file and Markdown entries; CodeRed has no chat editor or integrated browser.',
    'workbench.editor.dragToOpenWindow': 'A dragged out editor opens where it is dropped, but never moves into another window under the pointer, and where the system hides window places (Wayland) it opens wherever the system puts it.',
    'workbench.editor.newWindowDimensions': 'Maximized windows on macOS only, and a file with unsaved text copied into a new window is a second copy there, not one text shared with this window.',
    'workbench.editor.languageDetection': 'A hand-written guesser of 36 languages stands in for the model upstream uses, and was measured only on short snippets written for it.',
    'workbench.editor.historyBasedLanguageDetection': "The guesser, which weighs that history, is not upstream's model.",
    'workbench.editor.preferHistoryBasedLanguageDetection': "The guesser, which weighs that history, is not upstream's model.",
    'workbench.editorAssociations': "Only the text editor (`default`), the notebook editor, the Markdown preview and the picture preview can be named; upstream's Markdown Editor and its audio and video players are not there.",
    'editor.pasteAs.enabled': 'Only text and copied files are read from the clipboard: "Insert HTML" needs ui.desktop to read HTML, and copied pictures aren\'t offered.',
    'terminal.integrated.enablePersistentSessions': "Only terminals in the editor area come back, as plain text with no colours and with no shell until Enter; the panel's do not.",
    'terminal.integrated.persistentSessionReviveProcess': '`onExit` and `onExitAndWindowClose` act alike, and the process is only started on Enter.',
    'terminal.integrated.persistentSessionScrollback': 'Only for terminals in the editor area.',
    'workbench.diffEditorAssociations': 'Only Git changes of pictures have a second comparison editor (`imagePreview.previewEditor` or `default`); comparisons from the history and elsewhere are of text.',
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
    # Agreed with the user on 2 January 2027: nothing for these to do without a browser, a service, AI or extension code.
    ('workbench.browser.', 'there is no built-in browser'),
    ('workbench.cloudChanges.', 'cloud changes need an online service'),
    ('workbench.experimental.cloudChanges.', 'cloud changes need an online service'),
    ('workbench.experimental.share.enabled', 'only extensions that run code use it'),
    ('workbench.enableExperiments', 'VS Code\'s own online experiments'),
    ('workbench.accounts.showAvatar', 'there are no online accounts'),
    ('git.githubAuthentication', 'there are no online accounts'),
    ('workbench.agentFirst.enabled', 'needs an AI service'),
    ('workbench.commandPalette.experimental.', 'needs an AI service'),
    ('workbench.editor.markdownDefaultEditorInAgentsWindow', 'needs an AI service'),
    ('workbench.settings.enableNaturalLanguageSearch', 'needs an AI service'),
    ('workbench.settings.showAISearchToggle', 'needs an AI service'),
    ('search.searchView.keywordSuggestions', 'needs an AI service'),
    ('search.searchView.semanticSearchBehavior', 'needs an AI service'),
    ('editor.inlineCompletionsAccessibilityVerbose', 'no inline (AI) completions'),
    ('editor.screenReaderAnnounceInlineSuggestion', 'no inline (AI) completions'),
    ('scm.showInputActionButton', 'only extensions that run code use it'),
    ('scm.structuralDiff.enabled', 'only extensions that run code use it'),
    ('workbench.externalUriOpeners', 'only extensions that run code use it'),
    ('workbench.remoteIndicator.showExtensionRecommendations', 'only extensions that run code use it'),
    ('workbench.welcomePage.walkthroughs.openOnInstall', 'only extensions that run code use it'),
    ('search.useIgnoreFilesInFindFiles', 'only extensions that run code use it'),
    ('editor.suggest.showCustomcolors', 'only extensions that run code use it'),
    ('editor.suggest.showIssues', 'only extensions that run code use it'),
    ('editor.suggest.showUsers', 'only extensions that run code use it'),
    ('workbench.hover.reducedDelay', 'only the chat\'s list of sessions uses it'), ('workbench.welcomePage.experimentalOnboarding', 'needs an AI service'),
    ('workbench.tree.autoCollapseCheckedFolders', 'only extensions that run code use it'),
    ('workbench.view.showQuietly', 'only extensions that run code use it'),
    ('workbench.panel.output', 'part of workbench.view.showQuietly'),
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
        # A name that's read but that nothing here can use doesn't apply either.
        state[n] = 'na' if any(n == at for at, _ in NA) else ('partly' if n in PARTLY else 'supported') if n in have else ('na' if why_not(n) else 'no')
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
