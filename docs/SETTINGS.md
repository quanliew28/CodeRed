# Settings

VS Code's settings for what CodeRed has, beside what CodeRed reads. Made by `scripts/settings.py` from `microsoft/vscode` at `2b340e82846db589c2575b1aee8aa9edb49c1479` and `app/src/settings.blood`; don't edit it by hand.

"Supported" means the name is read in every layer. Entries are only as checked as their tests and `docs/compat/features.json`; "partly" lists the differences known. A setting that is not here as supported or partly is reported as unused.

Not covered: `terminal.integrated.*`, `task.*`, and settings of extensions other than Git.

| Namespace | Supported | Partly | Not yet | Doesn't apply |
|---|---|---|---|---|
| `breadcrumbs` | 33 | 1 | 0 | 0 |
| `debug` | 24 | 6 | 5 | 0 |
| `editor` | 194 | 46 | 21 | 35 |
| `explorer` | 24 | 2 | 1 | 0 |
| `files` | 24 | 4 | 1 | 0 |
| `git` | 84 | 15 | 6 | 0 |
| `problems` | 5 | 1 | 0 | 0 |
| `scm` | 22 | 8 | 2 | 0 |
| `search` | 28 | 3 | 4 | 0 |
| `window` | 14 | 10 | 5 | 4 |
| `workbench` | 73 | 54 | 59 | 0 |
| `zenMode` | 8 | 1 | 0 | 0 |
| All | 533 | 151 | 104 | 39 |

## Partly

| Setting | Default | What differs |
|---|---|---|
| `breadcrumbs.showEditorType` | true | The picker covers built-in editors only, and a comparison has no Set Default (Diff Only). |
| `debug.allowBreakpointsEverywhere` | false | There are no debugger extensions to say which languages take breakpoints; a fixed list of programming languages does. |
| `debug.autoExpandLazyVariables` | auto | `auto` never expands: CodeRed is not told whether a screen reader is on. |
| `debug.console.filters` | {} | A preset matches text with `*`, but not by camel-case initials. |
| `debug.console.fontFamily` | default | Rows with characters outside ASCII in a font of your own are wrapped by an estimate. |
| `debug.inlineValues` | auto | Pointing at a value that was cut short does not show it whole. |
| `debug.toolBarLocation` | floating | `commandCenter` shows the floating toolbar, not one beside the command center. |
| `editor.accessibilityPageSize` | 500 | A page of more than 20,000 bytes is cut round the cursor. |
| `editor.autoClosingComments` | languageDefined | Only the `/*` and `/**` pairs of C, C++, Java, JavaScript, TypeScript, PHP and Dart, and typing one inside a string or comment closes it too. |
| `editor.autoIndentOnPasteWithinString` | true | A string is recognised by the colouring of the line the paste starts or ends on. |
| `editor.codeLens` | true | A lens takes a whole line of its own; only server commands and showing references can be run from one. |
| `editor.codeLensFontFamily` | "" | One family for the window, not one per language. |
| `editor.codeLensFontSize` | 0 | The row stays a line high, so large letters overlap the text. |
| `editor.colorDecorators` | true | The squares open no colour picker, wrapping does not count their room, and they keep their own border whatever the theme says. |
| `editor.cursorBlinking` | blink | `smooth`, `phase` and `expand` blink as `blink` does |
| `editor.cursorSmoothCaretAnimation` | off | `explicit` glides for every move that leaves the text as it was, not only those the keyboard or mouse made. |
| `editor.definitionLinkOpensInPeek` | false | The word is not underlined while the key is held, and the click has no variant that opens to the side. |
| `editor.doubleClickSelectsBlock` | true | Brackets in strings and comments count, and a string is recognised by its colouring. |
| `editor.dropIntoEditor.enabled` | true | Only files dragged from the explorer can be dropped into text, not ones from other programs. |
| `editor.foldingImportsByDefault` | false | A file closed and opened again has its imports closed again, even if they were left open. |
| `editor.foldingMaximumRegions` | 5000 | Nothing says that the limit was reached. |
| `editor.foldingStrategy` | auto | A server's `workspace/foldingRange/refresh` is not heeded: its ranges are asked for again only after an edit. |
| `editor.fontLigatures` | EditorFontLigatures.OFF | Only macOS turns ligatures and other font features on or off, and one setting holds for every language. |
| `editor.fontWeight` | normal | Only four weights (regular, medium, semibold and bold), so lighter ones are drawn regular, and one weight for every language. |
| `editor.fullwidthCharacterWidth` | font | `font` still gives a full-width character two columns, and `twoCells` centres it as if its glyph were one em wide. |
| `editor.gotoLocation.alternativeDefinitionCommand` | editor.action.goToReferences | `editor.action.revealDefinitionAside` opens in the same group. |
| `editor.guides.bracketPairs` | false | Pairs that open more than 500 lines above the view aren't drawn, and a theme's `editorBracketPairGuide` colours aren't read. |
| `editor.inlayHints.enabled` | on | Wrapping does not count the room hints take, and they cannot be clicked or hovered. |
| `editor.inlayHints.fontFamily` | "" | One family for the window, not one per language. |
| `editor.language.colorizedBracketPairs` | null | Pairs of more than one character, such as `begin` and `end`, are left out. |
| `editor.largeFileOptimizations` | true | CodeRed's limits for large files turn off wrapping, folding, sticky lines and symbols, not colouring. |
| `editor.letterSpacing` | 0 on macOS, else 0 | One value for every language. |
| `editor.linkedEditing` | false | Only a language server gives the ranges; there is no Start Linked Editing command and the mark keeps its own red whatever the theme says. |
| `editor.links` | true | Only web and file addresses written in the text; servers' document links are not asked for, and nothing says so on hover. |
| `editor.minimap.markSectionHeaderRegex` | see source | The expression is run by PCRE, whose syntax differs from JavaScript's in places. |
| `editor.minimap.showMarkSectionHeaders` | true | Whether a `MARK:` is in a comment goes by the quick colouring, which may miss a block comment opened far above. |
| `editor.mouseMiddleClickAction` | default | `openLink` and `ctrlLeftClick` know web addresses and definitions only, with no links from language servers. |
| `editor.peekWidgetDefaultFocus` | tree | The code in a peek has no cursor of its own: with "editor" the arrows scroll it. |
| `editor.rename.enablePreview` | true | The preview is a list to tick off, not the Refactor Preview view, and file operations cannot be left out of it. |
| `editor.renameOnType` | false | As editor.linkedEditing. |
| `editor.roundedSelection` | true | High-contrast themes round selections too, and the first row in view is taken as a selection's first. |
| `editor.scrollOnMiddleClick` | false | The pointer doesn't change shape to show the direction. |
| `editor.selectionClipboard` | true | On Linux, as upstream, but what's selected is kept within CodeRed's window rather than in the system's primary selection. |
| `editor.smoothScrolling` | false | Only the wheel and scrolling that follows the cursor glide; jumps by scroll bar, minimap and folding do not. |
| `editor.snippets.codeActions.enabled` | true | The light bulb does not show where snippets are all there is. |
| `editor.suggest.insertMode` | insert | No Shift+Enter or Shift+Tab to accept the other way once. |
| `editor.suggest.localityBonus` | false | Brackets in strings and comments count. |
| `editor.suggest.preview` | false | Only a suggestion that carries straight on from what is typed is shown ahead, and only its first line. |
| `editor.suggest.showInlineDetails` | true | There is no separate details pane, so turning inline details off hides details altogether. |
| `editor.suggest.showStatusBar` | false | Shows the Insert, Replace or Select action only; there is no details pane, so no Show More or Show Less. |
| `editor.tabFocusMode` | false | Tab only goes to the side bar or the panel, not through every control. |
| `editor.unusualLineTerminators` | prompt | Looked for when a file is opened and after a paste, not after other edits. |
| `editor.wordWrapIndicator` | false | The theme's `editorWordWrapIndicator.foreground` is not read: the arrow has the colour of blanks. |
| `explorer.autoRevealExclude` | an object | A [set] in a pattern matches ASCII characters only, and braces expand to at most 64 patterns. |
| `explorer.compactFolders` | true | Folders merged into one row cannot be chosen one by one, and they stay merged when a screen reader is in use. |
| `files.autoGuessEncoding` | false | CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text. |
| `files.candidateGuessEncodings` | [] | CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text. |
| `files.simpleDialog.enable` | false | The picker has no OK button, and saving does not start with the file name selected. |
| `files.simpleDialog.selectInitialPath` | auto | `auto` never selects: CodeRed is not told whether a screen reader is on. |
| `git.blame.editorDecoration.enabled` | false | Only the focused editor's working file; staged and compared texts have no blame, and the hover has no avatar, statistics actions or links. |
| `git.blame.editorDecoration.template` | see source | Emoji shortcodes in a subject are left as written, and dates are written year-month-day rather than by locale. |
| `git.blame.statusBarItem.enabled` | true | Clicking the item doesn't open the commit. |
| `git.blame.statusBarItem.template` | ${authorName} (${authorDateAgo}) | Emoji shortcodes in a subject are left as written, and dates are written year-month-day rather than by locale. |
| `git.branchProtection` | [] | Patterns are matched by the CodeRed glob matcher, which has no extglobs, and no extension can add protected branches. |
| `git.branchRandomName.dictionary` | ["adjectives", "animals"] | The word lists are CodeRed's own, and shorter. |
| `git.branchRandomName.enable` | false | The word lists are CodeRed's own, and shorter; a new name is asked for with a row of the list. |
| `git.closeDiffOnOperation` | false | A comparison with the file itself on the right turns back into the file rather than closing. |
| `git.defaultCloneDirectory` | null | Fills in the folder typed in a box; there is no folder dialog. |
| `git.detectWorktrees` | false | A worktree outside the window's folders is listed only if its folder is trusted. |
| `git.openRepositoryInParentFolders` | prompt | A parent repository whose folder is not trusted is not offered; open and trust that folder instead. |
| `git.showActionButton` | an object | The button has no Continue form during a merge or rebase, and its menu has no Commit (Amend). |
| `git.supportCancellation` | false | Cancel is in the Source Control view and the command palette, not in a notification. |
| `git.useEditorAsCommitInput` | true | Git fills the editor and CodeRed commits the file once it is closed, so a pre-commit hook runs then and prepare-commit-msg runs twice. |
| `git.worktreeSymlinkFolders` | [] | On Windows a symbolic link is made, not a junction, so it needs the right to make one. |
| `problems.defaultViewMode` | tree | The table has no quick-fix light bulb, code links or column resizing, and does not interleave two servers problems for one file by place. |
| `scm.diffDecorationsGutterAction` | diff | The change shows as a box over the text with no buttons to revert, stage or go to the next one. |
| `scm.graph.badges` | filter | The graph has no picker of refs and no base branch, so "filter" shows the checked out branch and the one it follows. |
| `scm.graph.showIncomingChanges` | true | A row that marks where they are; it doesn't open to show the changed files. |
| `scm.graph.showOutgoingChanges` | true | A row that marks where they are; it doesn't open to show the changed files. |
| `scm.repositories.explorer` | false | Lists branches, tags and the latest stash of the chosen repository; no worktrees or remote branches, and only checkout and pop act on them. |
| `scm.repositories.selectionMode` | multiple | There is one message box and commit button, for the chosen repository; a line of another one switches to it. |
| `scm.repositories.visible` | 10 | 0 shows every repository rather than letting the list be resized. |
| `scm.workingSets.enabled` | false | A branch's set is its open files and the one in front, not the arrangement of editor groups. |
| `search.defaultViewMode` | ViewMode.List | Folder rows of the tree cannot be replaced, and the tree does not follow search.sortOrder. |
| `search.searchEditor.reusePriorSearchConfiguration` | false | What the prior search editor had is remembered until the window closes, not across restarts. |
| `search.useIgnoreFilesInFindFiles` | false | CodeRed has no extension host or `workspace.findFiles` API; the name is read and scoped and `App.find_files_heeds_ignores` mirrors the policy, but no API call uses it |
| `window.autoDetectColorScheme` | false | A change of the system's colours is noticed when the window gets the keyboard or within 30 seconds, not at once. |
| `window.autoDetectHighContrast` | true | A change is noticed when the window gets the keyboard or within 30 seconds; on Windows, light or dark goes by the apps' theme. |
| `window.clickThroughInactive` | true | The click is told apart by coming within 100 ms of the window getting the keyboard; not tried on a real window. |
| `window.commandCenter` | true | No back and forward arrows beside it and no hover; where Linux and Windows have no painted menu strip (a compact or hidden menu bar) there is no command center. |
| `window.confirmBeforeClose` | see source | The question has no "Do not ask me again" box. |
| `window.confirmSaveUntitledWorkspace` | true | The question has no "Always discard untitled workspaces" box. |
| `window.newWindowDimensions` | default | Only the Mac tells where a window is, so elsewhere "inherit" and "offset" give the size alone; "maximized" sizes the window to the free screen rather than maximizing it. |
| `window.restoreFullscreen` | false | One choice for all windows, that of the last one closed, and not kept when the window is killed. |
| `window.systemColorTheme` | default | What the system is set to is looked up when the window gets the keyboard or within 30 seconds of a change. |
| `window.title` | by platform | `${remoteName}` and `${folderLocation}` are empty |
| `workbench.commandPalette.showAskInChat` | true | Offered whenever an agent is configured, not only with natural language search; what is half written in the Chat view is kept. |
| `workbench.editor.autoLockGroups` | defaultAutoLockGroupConfiguration | Only the text editor (`default`) and the notebook editor exist to be listed. |
| `workbench.editor.centeredLayoutFixedWidth` | false | The centred column cannot be resized by dragging, so a fixed width is always the initial 900 points. |
| `workbench.editor.decorations.badges` | true | Only Git status and problem marks decorate tabs; there are no extension decorations. |
| `workbench.editor.decorations.colors` | true | Only Git status and problem marks decorate tabs; there are no extension decorations. |
| `workbench.editor.defaultBinaryEditor` | "" | Only `default` and `jupyter-notebook` open a binary file without asking, and the question is a dialog, not a page in the editor. |
| `workbench.editor.dragToOpenWindow` | true | Only a saved file can be dragged out, and it opens in a new window, not where it is dropped or in a window under the pointer. |
| `workbench.editor.editorActionsLocation` | default | The actions are Split, Unlock and a More Actions menu (Close All, Close Saved, Lock Group), and in the title bar they are missing where no title bar shows. |
| `workbench.editor.empty.hint` | text | The one-line hint is not in italics, and its "don't show" acts at once, without a menu. |
| `workbench.editor.experimental.emptyEditorHintActions` | true | The list has no New Chat Editor entry. |
| `workbench.editor.historyBasedLanguageDetection` | true | History is the languages open since CodeRed started, and the guesser is not upstream's model. |
| `workbench.editor.languageDetection` | true | A hand-written guesser of sixteen languages stands in for the model upstream uses, and notebook cells are not detected. |
| `workbench.editor.languageDetectionHints` | an object | Notebook cells have no hint, so `notebookEditors` does nothing. |
| `workbench.editor.mouseBackForwardToNavigate` | true | Mouse buttons 4 and 5 reach CodeRed on macOS only. |
| `workbench.editor.navigationScope` | default | Places in notebooks are remembered by file, not by cell and line. |
| `workbench.editor.newTabButton` | false | Its menu has the text file and Markdown entries; CodeRed has no chat editor or integrated browser. |
| `workbench.editor.newWindowDimensions` | default | Maximized windows on macOS only, and only a saved file can be moved or copied into a new window. |
| `workbench.editor.preferHistoryBasedLanguageDetection` | false | History is the languages open since CodeRed started, and the guesser is not upstream's model. |
| `workbench.editor.splitOnDragAndDrop` | true | Applies to tabs and files from the explorer: a whole group cannot be dragged. |
| `workbench.editor.titleScrollbarVisibility` | auto | In auto the tab and breadcrumb scroll bars show while the pointer is over them and do not fade. |
| `workbench.editorAssociations` |  | Only the text editor (`default`) and the notebook editor can be named. |
| `workbench.editorLargeFileConfirmation` | see source | The question is a dialog, not a page in the editor, and comparisons and remote files do not ask. |
| `workbench.externalBrowser` |  | Taken from the user's settings only, never a workspace's, trusted or not; a browser that starts and then fails is not noticed, so the system's does not take over. |
| `workbench.layoutControl.type` | both | The layout button opens a list of the layout commands in the command box, not upstream's dropdown or Customize Layout picker with its toggles. |
| `workbench.list.defaultFindMatchType` | fuzzy | Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders. |
| `workbench.list.defaultFindMode` | highlight | Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders. |
| `workbench.list.horizontalScrolling` | false | Only the explorer scrolls sideways, and it shows no horizontal scroll bar. |
| `workbench.list.keyboardNavigation` | highlight | Only the explorer has find in the list, and it looks at the rows that show, not inside closed folders. |
| `workbench.list.multiSelectModifier` | ctrlCmd | Only the explorer selects several rows; the Open Editors and Source Control views do not. |
| `workbench.list.scrollByPage` | false | The debug console, the breadcrumbs lists, the references beside a peek and the Source Control graph and timeline do not follow it. |
| `workbench.list.smoothScrolling` | false | The debug console, the breadcrumbs lists, the references beside a peek and the Source Control graph and timeline do not follow it. |
| `workbench.list.typeNavigationMode` | automatic | Only the explorer goes to names by typing. |
| `workbench.localHistory.enabled` | true | Remote files are not kept, and there is no Timeline view: entries are reached from the Local History commands. |
| `workbench.panel.showLabels` | true | With it off, the pictures have no hover that names them. |
| `workbench.reduceMotion` | auto | On Windows the system's choice is not read, and a change elsewhere takes up to 30 seconds to be noticed. |
| `workbench.secondarySideBar.defaultVisibility` | visibleInWorkspace | The secondary side bar holds the Chat view only; while the setting is not set and no agent is configured it stays closed, and a new installation does not show it in an empty window. |
| `workbench.secondarySideBar.forceMaximized` | false | The secondary side bar holds the Chat view only, and the setting takes effect at startup and when the last editor closes, not the moment it is changed. |
| `workbench.secondarySideBar.showLabels` | true | The secondary side bar holds the Chat view only, so only its title changes, and the picture has no hover that names it. |
| `workbench.settings.alwaysShowAdvancedSettings` | product.quality !== 'stable' | Off by default, as in upstream's stable build; only the settings CodeRed reads are listed. |
| `workbench.settings.applyToAllProfiles` | [] | Set in settings.json only: the settings editor has no "Apply Setting to all Profiles" item, and language blocks are not shared. |
| `workbench.settings.editor` | ui | The settings editor lists only the settings CodeRed reads, in groups by name with no Commonly Used, language filter, reset or gear menu; objects and lists are changed in the file; a workspace file has no tab of its own. |
| `workbench.settings.openDefaultKeybindings` | false | The default shortcuts file lists CodeRed's own commands and keys, without `when` conditions or the list of unbound commands. |
| `workbench.settings.openDefaultSettings` | false | The defaults and the user's file are two editor groups, not one split editor, and list only the settings CodeRed reads; defaults that differ between systems or are made by code are left out. |
| `workbench.settings.settingsSearchTocBehavior` | filter | The table of contents is CodeRed's own, one level of groups by name. |
| `workbench.settings.useSplitJSON` | false | The defaults and the user's file are two editor groups, not one split editor, and list only the settings CodeRed reads. |
| `workbench.shadows` | true | Shadows fall from the title bar and the activity bar only, not from tabs or the panel onto the editor. |
| `workbench.startupEditor` | welcomePage | The Welcome page is the start screen, not an editor tab, so the first file opened takes its place; `readme` opens the file as text, not a preview; `terminal` opens in the panel, not in the editor area, and only in a trusted folder. |
| `workbench.tips.enabled` | true | The commands offered are not shuffled, and Open Recent is left out, as CodeRed has no such command. |
| `workbench.tree.collapseRecursive` | false | Only the explorer folds recursively, by this setting or by Alt. |
| `workbench.tree.enableStickyScroll` | true | Only the explorer keeps folders at the top. |
| `workbench.tree.indent` | 8 | the explorer only; its folder marks take the room they always did |
| `workbench.tree.renderIndentGuides` | onHover | Only the explorer draws indent guides. |
| `workbench.tree.stickyScrollMaxItemCount` | 7 | Only the explorer keeps folders at the top. |
| `workbench.view.alwaysShowHeaderActions` | false | Only the explorer's folder header hides its buttons; other views' header buttons always show. |
| `zenMode.silentNotifications` | true | Errors still show, but they are told from other messages by their wording, so some may be misjudged. |

## Doesn't apply

| Setting | Why |
|---|---|
| `editor.accessibilitySupport` | screen readers are told through the system, always |
| `editor.dirtyDiff.useDiffPackage` | VS Code's own choice of code |
| `editor.editContext` | a browser input method |
| `editor.experimental.asyncTokenization` | VS Code's own experiments |
| `editor.experimental.asyncTokenizationLogging` | VS Code's own experiments |
| `editor.experimental.asyncTokenizationVerification` | VS Code's own experiments |
| `editor.experimental.editorViewGlyphCache` | VS Code's own experiments |
| `editor.experimental.editorViewIncrementalRendering` | VS Code's own experiments |
| `editor.experimental.editorViewOverscan` | VS Code's own experiments |
| `editor.experimental.preferTreeSitter.css` | VS Code's own experiments |
| `editor.experimental.preferTreeSitter.ini` | VS Code's own experiments |
| `editor.experimental.preferTreeSitter.regex` | VS Code's own experiments |
| `editor.experimental.preferTreeSitter.typescript` | VS Code's own experiments |
| `editor.experimental.treeSitterTelemetry` | VS Code's own experiments |
| `editor.experimentalGpuAcceleration` | the whole window is drawn by the GPU already |
| `editor.experimentalWhitespaceRendering` | a browser matter |
| `editor.inlineSuggest.edits.allowCodeShifting` | no inline (AI) completions |
| `editor.inlineSuggest.edits.longDistanceHintContextLineCount` | no inline (AI) completions |
| `editor.inlineSuggest.edits.renderSideBySide` | no inline (AI) completions |
| `editor.inlineSuggest.edits.showCollapsed` | no inline (AI) completions |
| `editor.inlineSuggest.edits.showLongDistanceHint` | no inline (AI) completions |
| `editor.inlineSuggest.enabled` | no inline (AI) completions |
| `editor.inlineSuggest.experimental.emptyResponseInformation` | no inline (AI) completions |
| `editor.inlineSuggest.experimental.showOnSuggestConflict` | no inline (AI) completions |
| `editor.inlineSuggest.experimental.suppressInlineSuggestions` | no inline (AI) completions |
| `editor.inlineSuggest.fontFamily` | no inline (AI) completions |
| `editor.inlineSuggest.minShowDelay` | no inline (AI) completions |
| `editor.inlineSuggest.showToolbar` | no inline (AI) completions |
| `editor.inlineSuggest.suppressInSnippetMode` | no inline (AI) completions |
| `editor.inlineSuggest.suppressSuggestions` | no inline (AI) completions |
| `editor.inlineSuggest.syntaxHighlightingEnabled` | no inline (AI) completions |
| `editor.inlineSuggest.triggerCommandOnProviderChange` | no inline (AI) completions |
| `editor.minimalEdits.useDiffPackage` | VS Code's own choice of code |
| `editor.renderRichScreenReaderContent` | a browser matter |
| `editor.textMateWebAssembly` | there is no browser or WebAssembly |
| `window.dialogStyle` | questions are always painted |
| `window.menuStyle` | menus are the system's on a Mac and painted elsewhere |
| `window.nativeTabs` | each window is a process of its own |
| `window.titleBarStyle` | the window has one style of title bar |

## Supported

### breadcrumbs

| Setting | Default |
|---|---|
| `breadcrumbs.enabled` | true |
| `breadcrumbs.filePath` | on |
| `breadcrumbs.icons` | true |
| `breadcrumbs.showArrays` | true |
| `breadcrumbs.showBooleans` | true |
| `breadcrumbs.showClasses` | true |
| `breadcrumbs.showConstants` | true |
| `breadcrumbs.showConstructors` | true |
| `breadcrumbs.showEnumMembers` | true |
| `breadcrumbs.showEnums` | true |
| `breadcrumbs.showEvents` | true |
| `breadcrumbs.showFields` | true |
| `breadcrumbs.showFiles` | true |
| `breadcrumbs.showFunctions` | true |
| `breadcrumbs.showInUntitledFiles` | false |
| `breadcrumbs.showInterfaces` | true |
| `breadcrumbs.showKeys` | true |
| `breadcrumbs.showMethods` | true |
| `breadcrumbs.showModules` | true |
| `breadcrumbs.showNamespaces` | true |
| `breadcrumbs.showNull` | true |
| `breadcrumbs.showNumbers` | true |
| `breadcrumbs.showObjects` | true |
| `breadcrumbs.showOperators` | true |
| `breadcrumbs.showPackages` | true |
| `breadcrumbs.showProperties` | true |
| `breadcrumbs.showStrings` | true |
| `breadcrumbs.showStructs` | true |
| `breadcrumbs.showTypeParameters` | true |
| `breadcrumbs.showVariables` | true |
| `breadcrumbs.symbolPath` | on |
| `breadcrumbs.symbolPathSeparator` | . |
| `breadcrumbs.symbolSortOrder` | position |

### debug

| Setting | Default |
|---|---|
| `debug.breakpointsView.presentation` | list |
| `debug.confirmOnExit` | never |
| `debug.console.acceptSuggestionOnEnter` | off |
| `debug.console.closeOnEnd` | false |
| `debug.console.collapseIdenticalLines` | true |
| `debug.console.fontSize` | isMacintosh ? 12: 14 |
| `debug.console.historySuggestions` | true |
| `debug.console.lineHeight` | 0 |
| `debug.console.maximumLines` | 10000 |
| `debug.console.wordWrap` | true |
| `debug.enableStatusBarColor` | true |
| `debug.focusEditorOnBreak` | true |
| `debug.focusWindowOnBreak` | true |
| `debug.gutterMiddleClickAction` | logpoint |
| `debug.hideLauncherWhileDebugging` | false |
| `debug.hideSlowPreLaunchWarning` | false |
| `debug.onTaskErrors` | prompt |
| `debug.openDebug` | openOnDebugBreak |
| `debug.openExplorerOnEnd` | false |
| `debug.saveBeforeStart` | allEditorsInActiveGroup |
| `debug.showBreakpointsInOverviewRuler` | false |
| `debug.showInStatusBar` | onFirstSessionStart |
| `debug.showInlineBreakpointCandidates` | true |
| `debug.showVariableTypes` | false |

### editor

| Setting | Default |
|---|---|
| `editor.acceptSuggestionOnCommitCharacter` | true |
| `editor.acceptSuggestionOnEnter` | on |
| `editor.autoClosingBrackets` | languageDefined |
| `editor.autoClosingDelete` | auto |
| `editor.autoClosingOvertype` | auto |
| `editor.autoClosingQuotes` | languageDefined |
| `editor.autoIndent` | EditorAutoIndentStrategy.Full |
| `editor.autoIndentOnPaste` | false |
| `editor.autoSurround` | languageDefined |
| `editor.bracketPairColorization.enabled` | true |
| `editor.bracketPairColorization.independentColorPoolPerBracketType` | false |
| `editor.codeActionWidget.includeNearbyQuickFixes` | true |
| `editor.codeActionWidget.showHeaders` | true |
| `editor.codeActions.triggerOnFocusChange` | false |
| `editor.codeActionsOnSave` | {} |
| `editor.colorDecoratorsLimit` | 500 |
| `editor.columnSelection` | false |
| `editor.comments.ignoreEmptyLines` | true |
| `editor.comments.insertSpace` | true |
| `editor.cursorHeight` | 0 |
| `editor.cursorShape` | square |
| `editor.cursorStyle` | TextEditorCursorStyle.Line |
| `editor.cursorSurroundingLines` | 0 |
| `editor.cursorSurroundingLinesStyle` | default |
| `editor.cursorWidth` | 0 |
| `editor.defaultColorDecorators` | auto |
| `editor.detectIndentation` | true |
| `editor.dragAndDrop` | true |
| `editor.dropIntoEditor.preferences` | [] |
| `editor.emptySelectionClipboard` | true |
| `editor.fastScrollSensitivity` | 5 |
| `editor.find.addExtraSpaceOnTop` | true |
| `editor.find.autoFindInSelection` | never |
| `editor.find.closeOnResult` | false |
| `editor.find.cursorMoveOnType` | true |
| `editor.find.findOnType` | true |
| `editor.find.history` | workspace |
| `editor.find.loop` | true |
| `editor.find.replaceHistory` | workspace |
| `editor.find.seedSearchStringFromSelection` | always |
| `editor.folding` | true |
| `editor.foldingHighlight` | true |
| `editor.fontFamily` | by platform |
| `editor.fontSize` | 12 on macOS, else 14 |
| `editor.formatOnPaste` | false |
| `editor.formatOnSave` |  |
| `editor.formatOnSaveMode` | file |
| `editor.formatOnType` | false |
| `editor.glyphMargin` | true |
| `editor.gotoLocation.alternativeDeclarationCommand` | editor.action.goToReferences |
| `editor.gotoLocation.alternativeImplementationCommand` | "" |
| `editor.gotoLocation.alternativeReferenceCommand` | "" |
| `editor.gotoLocation.alternativeTypeDefinitionCommand` | editor.action.goToReferences |
| `editor.gotoLocation.multipleDeclarations` | peek |
| `editor.gotoLocation.multipleDefinitions` | peek |
| `editor.gotoLocation.multipleImplementations` | peek |
| `editor.gotoLocation.multipleReferences` | peek |
| `editor.gotoLocation.multipleTypeDefinitions` | peek |
| `editor.guides.bracketPairsHorizontal` | active |
| `editor.guides.highlightActiveBracketPair` | true |
| `editor.guides.highlightActiveIndentation` | true |
| `editor.guides.indentation` | true |
| `editor.hideCursorInOverviewRuler` | false |
| `editor.hover.above` | true |
| `editor.hover.delay` | 300 |
| `editor.hover.enabled` | on |
| `editor.hover.hidingDelay` | 300 |
| `editor.hover.showLongLineWarning` | true |
| `editor.hover.sticky` | true |
| `editor.indentSize` | tabSize |
| `editor.inertialScroll` | false |
| `editor.inlayHints.fontSize` | 0 |
| `editor.inlayHints.maximumLength` | 43 |
| `editor.inlayHints.padding` | false |
| `editor.insertSpaces` | true |
| `editor.lightbulb.enabled` | ShowLightbulbIconMode.OnCode |
| `editor.lineHeight` | 0 |
| `editor.lineNumbers` | on |
| `editor.lineNumbersMinChars` | 5 |
| `editor.matchBrackets` | always |
| `editor.maxTokenizationLineLength` | 20_000 |
| `editor.minimap.autohide` | none |
| `editor.minimap.enabled` | true |
| `editor.minimap.maxColumn` | 120 |
| `editor.minimap.scale` | 1 |
| `editor.minimap.sectionHeaderFontSize` | 9 |
| `editor.minimap.sectionHeaderLetterSpacing` | 1 |
| `editor.minimap.showRegionSectionHeaders` | true |
| `editor.minimap.showSlider` | mouseover |
| `editor.minimap.side` | right |
| `editor.minimap.size` | proportional |
| `editor.mouseWheelScrollSensitivity` | 1 |
| `editor.mouseWheelZoom` | false |
| `editor.multiCursorLimit` | 10000 |
| `editor.multiCursorModifier` | altKey |
| `editor.multiCursorPaste` | spread |
| `editor.occurrencesHighlight` | singleFile |
| `editor.occurrencesHighlightDelay` | 0 |
| `editor.occurrencesHighlightFromAllProviders` | false |
| `editor.overtypeCursorStyle` | TextEditorCursorStyle.Block |
| `editor.overtypeOnPaste` | true |
| `editor.overviewRulerBorder` | true |
| `editor.overviewRulerLanes` | 3 |
| `editor.padding.bottom` | 0 |
| `editor.padding.top` | 0 |
| `editor.parameterHints.cycle` | true |
| `editor.parameterHints.enabled` | true |
| `editor.quickSuggestions` | defaults |
| `editor.quickSuggestionsDelay` | 10 |
| `editor.renderControlCharacters` | true |
| `editor.renderFinalNewline` | dimmed on Linux, else on |
| `editor.renderLineHighlight` | line |
| `editor.renderLineHighlightOnlyWhenFocus` | false |
| `editor.renderWhitespace` | selection |
| `editor.rulers` | defaults |
| `editor.scrollBeyondLastColumn` | 4 |
| `editor.scrollBeyondLastLine` | true |
| `editor.scrollPredominantAxis` | true |
| `editor.scrollbar.horizontal` | auto |
| `editor.scrollbar.horizontalScrollbarSize` | 12 |
| `editor.scrollbar.ignoreHorizontalScrollbarInContentHeight` | false |
| `editor.scrollbar.scrollByPage` | false |
| `editor.scrollbar.vertical` | auto |
| `editor.scrollbar.verticalScrollbarSize` | 14 |
| `editor.selectedTextMatchMode` | findOptions |
| `editor.selectionHighlight` | true |
| `editor.selectionHighlightMaxLength` | 200 |
| `editor.selectionHighlightMultiline` | false |
| `editor.semanticHighlighting.enabled` | configuredByTheme |
| `editor.semanticTokenColorCustomizations` | {} |
| `editor.showDeprecated` | true |
| `editor.showFoldingControls` | mouseover |
| `editor.showUnused` | true |
| `editor.smartSelect.selectLeadingAndTrailingWhitespace` | true |
| `editor.smartSelect.selectSubwords` | true |
| `editor.snippetSuggestions` | inline |
| `editor.stablePeek` | false |
| `editor.stickyScroll.defaultModel` | outlineModel |
| `editor.stickyScroll.enabled` | true |
| `editor.stickyScroll.maxLineCount` | 5 |
| `editor.stickyScroll.scrollWithEditor` | true |
| `editor.stickyTabStops` | false |
| `editor.suggest.filterGraceful` | true |
| `editor.suggest.filteredTypes` |  |
| `editor.suggest.matchOnWordStartOnly` | true |
| `editor.suggest.reopenOnDelete` | false |
| `editor.suggest.selectionMode` | always |
| `editor.suggest.shareSuggestSelections` | false |
| `editor.suggest.showClasses` | true |
| `editor.suggest.showColors` | true |
| `editor.suggest.showConstants` | true |
| `editor.suggest.showConstructors` | true |
| `editor.suggest.showDeprecated` | true |
| `editor.suggest.showEnumMembers` | true |
| `editor.suggest.showEnums` | true |
| `editor.suggest.showEvents` | true |
| `editor.suggest.showFields` | true |
| `editor.suggest.showFiles` | true |
| `editor.suggest.showFolders` | true |
| `editor.suggest.showFunctions` | true |
| `editor.suggest.showIcons` | true |
| `editor.suggest.showInterfaces` | true |
| `editor.suggest.showKeywords` | true |
| `editor.suggest.showMethods` | true |
| `editor.suggest.showModules` | true |
| `editor.suggest.showOperators` | true |
| `editor.suggest.showProperties` | true |
| `editor.suggest.showReferences` | true |
| `editor.suggest.showSnippets` | true |
| `editor.suggest.showStructs` | true |
| `editor.suggest.showTypeParameters` | true |
| `editor.suggest.showUnits` | true |
| `editor.suggest.showValues` | true |
| `editor.suggest.showVariables` | true |
| `editor.suggest.showWords` | true |
| `editor.suggest.snippetsPreventQuickSuggestions` | false |
| `editor.suggestFontSize` | 0 |
| `editor.suggestLineHeight` | 0 |
| `editor.suggestOnTriggerCharacters` | true |
| `editor.suggestSelection` | first |
| `editor.tabCompletion` | off |
| `editor.tabSize` | 4 |
| `editor.tokenColorCustomizations` | {} |
| `editor.trimAutoWhitespace` | true |
| `editor.trimWhitespaceOnDelete` | false |
| `editor.unfoldOnClickAfterEndOfLine` | false |
| `editor.useTabStops` | true |
| `editor.wordBasedSuggestions` | offWithInlineSuggestions |
| `editor.wordBreak` | normal |
| `editor.wordSeparators` | the usual separators |
| `editor.wordWrap` | off |
| `editor.wordWrapColumn` | 80 |
| `editor.wrapOnEscapedLineFeeds` | false |
| `editor.wrappingIndent` | same |

### explorer

| Setting | Default |
|---|---|
| `explorer.autoReveal` | true |
| `explorer.confirmDelete` | true |
| `explorer.confirmDragAndDrop` | true |
| `explorer.confirmPasteNative` | true |
| `explorer.confirmUndo` | UndoConfirmLevel.Default |
| `explorer.copyPathSeparator` | auto |
| `explorer.copyRelativePathSeparator` | auto |
| `explorer.decorations.badges` | true |
| `explorer.decorations.colors` | true |
| `explorer.enableDragAndDrop` | true |
| `explorer.enableUndo` | true |
| `explorer.excludeGitIgnore` | false |
| `explorer.expandSingleFolderWorkspaces` | true |
| `explorer.fileNesting.enabled` | false |
| `explorer.fileNesting.expand` | true |
| `explorer.fileNesting.patterns` | an object |
| `explorer.focusEditorOnSingleClick` | false |
| `explorer.incrementalNaming` | simple |
| `explorer.openEditors.minVisible` | 0 |
| `explorer.openEditors.sortOrder` | editorOrder |
| `explorer.openEditors.visible` | 9 |
| `explorer.sortOrder` | SortOrder.Default |
| `explorer.sortOrderLexicographicOptions` | LexicographicOptions.Default |
| `explorer.sortOrderReverse` | false |

### files

| Setting | Default |
|---|---|
| `files.associations` |  |
| `files.autoSave` | off |
| `files.autoSaveDelay` | 1000 |
| `files.autoSaveWhenNoErrors` | false |
| `files.autoSaveWorkspaceFilesOnly` | false |
| `files.defaultLanguage` |  |
| `files.dialog.defaultPath` |  |
| `files.enableTrash` | true |
| `files.encoding` | utf8 |
| `files.eol` | auto |
| `files.exclude` | an object |
| `files.hotExit` | onExit |
| `files.insertFinalNewline` | false |
| `files.readonlyExclude` | {} |
| `files.readonlyFromPermissions` | false |
| `files.readonlyInclude` | {} |
| `files.refactoring.autoSave` | true |
| `files.restoreUndoStack` | true |
| `files.saveConflictResolution` | askUser |
| `files.trimFinalNewlines` | false |
| `files.trimTrailingWhitespace` | false |
| `files.trimTrailingWhitespaceInRegexAndStrings` | true |
| `files.watcherExclude` | an object |
| `files.watcherInclude` | [] |

### git

| Setting | Default |
|---|---|
| `git.allowForcePush` | false |
| `git.allowNoVerifyCommit` | false |
| `git.alwaysShowStagedChangesResourceGroup` | false |
| `git.alwaysSignOff` | false |
| `git.autoRepositoryDetection` | true |
| `git.autoStash` | false |
| `git.autofetch` | false |
| `git.autofetchPeriod` | 180 |
| `git.autorefresh` | true |
| `git.blame.editorDecoration.disableHover` | false |
| `git.blame.ignoreWhitespace` | false |
| `git.branchPrefix` | "" |
| `git.branchProtectionPrompt` | alwaysPrompt |
| `git.branchSortOrder` | committerdate |
| `git.branchValidationRegex` | "" |
| `git.branchWhitespaceChar` | - |
| `git.checkoutType` | ["local", "remote", "tags"] |
| `git.commandsToLog` | [] |
| `git.commitShortHashLength` | 7 |
| `git.confirmEmptyCommits` | true |
| `git.confirmForcePush` | true |
| `git.confirmNoVerifyCommit` | true |
| `git.confirmSync` | true |
| `git.countBadge` | all |
| `git.decorations.enabled` | true |
| `git.defaultBranchName` | main |
| `git.detectSubmodules` | true |
| `git.detectSubmodulesLimit` | 10 |
| `git.detectWorktreesLimit` | 50 |
| `git.diagnosticsCommitHook.enabled` | false |
| `git.diagnosticsCommitHook.sources` | {"*": "error"} |
| `git.discardUntrackedChangesToTrash` | true |
| `git.enableCommitSigning` | false |
| `git.enableSmartCommit` | false |
| `git.enableStatusBarSync` | true |
| `git.enabled` | true |
| `git.fetchOnPull` | false |
| `git.followTagsWhenSync` | false |
| `git.ignoreLegacyWarning` | false |
| `git.ignoreLimitWarning` | false |
| `git.ignoreMissingGitWarning` | false |
| `git.ignoreRebaseWarning` | false |
| `git.ignoreSubmodules` | false |
| `git.ignoreWindowsGit27Warning` | false |
| `git.ignoredRepositories` | [] |
| `git.inputValidation` | false |
| `git.inputValidationLength` | 72 |
| `git.inputValidationSubjectLength` | 50 |
| `git.openAfterClone` | prompt |
| `git.openDiffOnClick` | true |
| `git.optimisticUpdate` | true |
| `git.path` | null |
| `git.postCommitCommand` | none |
| `git.promptToSaveFilesBeforeCommit` | always |
| `git.promptToSaveFilesBeforeStash` | always |
| `git.pruneOnFetch` | false |
| `git.pullBeforeCheckout` | false |
| `git.pullTags` | true |
| `git.rebaseWhenSync` | false |
| `git.rememberPostCommitCommand` | false |
| `git.replaceTagsWhenPull` | false |
| `git.repositoryScanIgnoredFolders` | ["node_modules"] |
| `git.repositoryScanMaxDepth` | 1 |
| `git.requireGitUserConfig` | true |
| `git.scanRepositories` | [] |
| `git.showCommitInput` | true |
| `git.showInlineOpenFileAction` | true |
| `git.showProgress` | true |
| `git.showPushSuccessNotification` | false |
| `git.showReferenceDetails` | true |
| `git.similarityThreshold` | 50 |
| `git.smartCommitChanges` | all |
| `git.statusLimit` | 10000 |
| `git.suggestSmartCommit` | true |
| `git.terminalGitEditor` | false |
| `git.timeline.date` | committed |
| `git.timeline.showAuthor` | true |
| `git.timeline.showUncommitted` | false |
| `git.untrackedChanges` | mixed |
| `git.useCommitInputAsStashMessage` | false |
| `git.useForcePushIfIncludes` | true |
| `git.useForcePushWithLease` | true |
| `git.verboseCommit` | false |
| `git.worktreeIncludeFiles` | [] |

### problems

| Setting | Default |
|---|---|
| `problems.autoReveal` | true |
| `problems.decorations.enabled` | true |
| `problems.showCurrentInStatus` | false |
| `problems.sortOrder` | severity |
| `problems.visibility` | true |

### scm

| Setting | Default |
|---|---|
| `scm.alwaysShowActions` | false |
| `scm.alwaysShowRepositories` | false |
| `scm.autoReveal` | true |
| `scm.compactFolders` | true |
| `scm.countBadge` | all |
| `scm.defaultViewMode` | list |
| `scm.defaultViewSortKey` | path |
| `scm.diffDecorations` | all |
| `scm.diffDecorationsGutterPattern` | {'added': false, 'modified': true} |
| `scm.diffDecorationsGutterVisibility` | always |
| `scm.diffDecorationsGutterWidth` | 3 |
| `scm.diffDecorationsIgnoreTrimWhitespace` | false |
| `scm.graph.pageOnScroll` | true |
| `scm.graph.pageSize` | 50 |
| `scm.inputFontFamily` | default |
| `scm.inputFontSize` | 13 |
| `scm.inputMaxLineCount` | 10 |
| `scm.inputMinLineCount` | 1 |
| `scm.providerCountBadge` | hidden |
| `scm.repositories.sortOrder` | discovery time |
| `scm.showActionButton` | true |
| `scm.workingSets.default` | current |

### search

| Setting | Default |
|---|---|
| `search.actionsPosition` | right |
| `search.collapseResults` | alwaysExpand |
| `search.decorations.badges` | true |
| `search.decorations.colors` | true |
| `search.exclude` | an object |
| `search.followSymlinks` | true |
| `search.globalFindClipboard` | false |
| `search.maxResults` | DEFAULT_MAX_SEARCH_RESULTS |
| `search.mode` | view |
| `search.quickAccess.preserveInput` | false |
| `search.quickOpen.history.filterSortOrder` | default |
| `search.quickOpen.includeHistory` | true |
| `search.quickOpen.includeSymbols` | false |
| `search.searchEditor.defaultNumberOfContextLines` | 1 |
| `search.searchEditor.doubleClickBehaviour` | goToLocation |
| `search.searchEditor.focusResultsOnSearch` | false |
| `search.searchEditor.singleClickBehaviour` | default |
| `search.searchOnType` | true |
| `search.searchOnTypeDebouncePeriod` | 300 |
| `search.seedOnFocus` | false |
| `search.seedWithNearestWord` | false |
| `search.showLineNumbers` | false |
| `search.smartCase` | false |
| `search.sortOrder` | SearchSortOrder.Default |
| `search.useGlobalIgnoreFiles` | false |
| `search.useIgnoreFiles` | true |
| `search.useParentIgnoreFiles` | false |
| `search.useReplacePreview` | true |

### window

| Setting | Default |
|---|---|
| `window.closeWhenEmpty` | false |
| `window.customMenuBarAltFocus` | true |
| `window.customTitleBarVisibility` | auto |
| `window.density.editorTabHeight` | default |
| `window.enableMenuBarMnemonics` | true |
| `window.menuBarVisibility` | classic |
| `window.newWindowProfile` | null |
| `window.openFilesInNewWindow` | off |
| `window.openFoldersInNewWindow` | default |
| `window.openWithoutArgumentsInNewWindow` | isMacintosh ? 'off': 'on' |
| `window.restoreWindows` | all |
| `window.titleSeparator` | defaultWindowTitleSeparator |
| `window.zoomLevel` | 0 |
| `window.zoomPerWindow` | true |

### workbench

| Setting | Default |
|---|---|
| `workbench.activityBar.compact` | false |
| `workbench.activityBar.iconClickBehavior` | toggle |
| `workbench.activityBar.location` | default |
| `workbench.colorCustomizations` | {} |
| `workbench.colorTheme` | the dark theme |
| `workbench.commandPalette.history` | 50 |
| `workbench.commandPalette.preserveInput` | false |
| `workbench.editor.alwaysShowEditorActions` | false |
| `workbench.editor.autoExpandMinimizedGroups` | true |
| `workbench.editor.centeredLayoutAutoResize` | true |
| `workbench.editor.closeEmptyGroups` | true |
| `workbench.editor.closeOnFileDelete` | false |
| `workbench.editor.doubleClickTabToToggleEditorGroupSizes` | expand |
| `workbench.editor.enablePreview` | true |
| `workbench.editor.enablePreviewFromCodeNavigation` | false |
| `workbench.editor.enablePreviewFromQuickOpen` | false |
| `workbench.editor.focusRecentEditorAfterClose` | true |
| `workbench.editor.hiddenEditorTypes` | [] |
| `workbench.editor.highlightModifiedTabs` | false |
| `workbench.editor.labelFormat` | default |
| `workbench.editor.limit.enabled` | false |
| `workbench.editor.limit.excludeDirty` | false |
| `workbench.editor.limit.perEditorGroup` | false |
| `workbench.editor.limit.value` | 10 |
| `workbench.editor.openPositioning` | right |
| `workbench.editor.openSideBySideDirection` | right |
| `workbench.editor.pinnedTabSizing` | normal |
| `workbench.editor.pinnedTabsOnSeparateRow` | false |
| `workbench.editor.preventPinnedEditorClose` | keyboardAndMouse |
| `workbench.editor.restoreEditors` | true |
| `workbench.editor.restoreViewState` | true |
| `workbench.editor.revealIfOpen` | false |
| `workbench.editor.scrollToSwitchTabs` | false |
| `workbench.editor.sharedViewState` | false |
| `workbench.editor.showIcons` | true |
| `workbench.editor.showTabIndex` | false |
| `workbench.editor.showTabs` | multiple |
| `workbench.editor.splitSizing` | auto |
| `workbench.editor.swipeToNavigate` | false |
| `workbench.editor.tabActionCloseVisibility` | true |
| `workbench.editor.tabActionLocation` | right |
| `workbench.editor.tabActionUnpinVisibility` | true |
| `workbench.editor.tabSizing` | fit |
| `workbench.editor.tabSizingFixedMaxWidth` | 160 |
| `workbench.editor.tabSizingFixedMinWidth` | 50 |
| `workbench.editor.titleScrollbarSizing` | default |
| `workbench.editor.untitled.labelFormat` | content |
| `workbench.editor.wrapTabs` | false |
| `workbench.iconTheme` | Seti |
| `workbench.layoutControl.enabled` | true |
| `workbench.list.fastScrollSensitivity` | 5 |
| `workbench.list.mouseWheelScrollSensitivity` | 1 |
| `workbench.list.openMode` | singleClick |
| `workbench.localHistory.exclude` |  |
| `workbench.localHistory.maxFileEntries` | 50 |
| `workbench.localHistory.maxFileSize` | 256 |
| `workbench.localHistory.mergeWindow` | 10 |
| `workbench.notifications.position` | NotificationsPosition.BOTTOM_RIGHT |
| `workbench.notifications.showInTitleBar` | true |
| `workbench.panel.defaultLocation` | bottom |
| `workbench.panel.opensMaximized` | preserve |
| `workbench.preferredDarkColorTheme` | see source |
| `workbench.preferredHighContrastColorTheme` | see source |
| `workbench.preferredHighContrastLightColorTheme` | see source |
| `workbench.preferredLightColorTheme` | see source |
| `workbench.quickOpen.closeOnFocusLost` | true |
| `workbench.quickOpen.preserveInput` | false |
| `workbench.sash.hoverDelay` | 300 |
| `workbench.sash.size` | isIOS ? 20: 4 |
| `workbench.sideBar.location` | left |
| `workbench.statusBar.visible` | true |
| `workbench.tree.expandMode` | singleClick |
| `workbench.trustedDomains.promptInTrustedWorkspace` | false |

### zenMode

| Setting | Default |
|---|---|
| `zenMode.centerLayout` | true |
| `zenMode.fullScreen` | true |
| `zenMode.hideActivityBar` | true |
| `zenMode.hideBreadcrumbs` | false |
| `zenMode.hideLineNumbers` | true |
| `zenMode.hideStatusBar` | true |
| `zenMode.restore` | true |
| `zenMode.showTabs` | multiple |

## Not yet

### debug

| Setting | Default |
|---|---|
| `debug.closeReadonlyTabsOnEnd` | false |
| `debug.disassemblyView.closeOnEnd` | true |
| `debug.disassemblyView.showSourceCode` | true |
| `debug.showSubSessionsInToolBar` | false |
| `debug.terminal.clearBeforeReusing` | false |

### editor

| Setting | Default |
|---|---|
| `editor.allowVariableFonts` | true |
| `editor.allowVariableFontsInAccessibilityMode` | false |
| `editor.allowVariableLineHeights` | true |
| `editor.colorDecoratorsActivatedOn` | clickAndHover |
| `editor.copyWithSyntaxHighlighting` | true |
| `editor.dropIntoEditor.showDropSelector` | afterDrop |
| `editor.find.globalFindClipboard` | false |
| `editor.fontVariations` | EditorFontVariations.OFF |
| `editor.inlineCompletionsAccessibilityVerbose` | false |
| `editor.language.brackets` | null |
| `editor.minimap.renderCharacters` | true |
| `editor.multiCursorMergeOverlapping` | true |
| `editor.pasteAs.enabled` | true |
| `editor.pasteAs.preferences` | [] |
| `editor.pasteAs.showPasteSelector` | afterPaste |
| `editor.screenReaderAnnounceInlineSuggestion` | true |
| `editor.suggest.showCustomcolors` | true |
| `editor.suggest.showIssues` | true |
| `editor.suggest.showUsers` | true |
| `editor.wordSegmenterLocales` | defaults |
| `editor.wrappingStrategy` | simple |

### explorer

| Setting | Default |
|---|---|
| `explorer.autoOpenDroppedFile` | true |

### files

| Setting | Default |
|---|---|
| `files.participants.timeout` | 60000 |

### git

| Setting | Default |
|---|---|
| `git.addAICoAuthor` | off |
| `git.confirmCommittedDelete` | true |
| `git.githubAuthentication` | null |
| `git.mergeEditor` | false |
| `git.terminalAuthentication` | true |
| `git.useIntegratedAskPass` | true |

### scm

| Setting | Default |
|---|---|
| `scm.showInputActionButton` | true |
| `scm.structuralDiff.enabled` | false |

### search

| Setting | Default |
|---|---|
| `search.experimental.closedNotebookRichContentResults` | false |
| `search.ripgrep.maxThreads` | 0 |
| `search.searchView.keywordSuggestions` | false |
| `search.searchView.semanticSearchBehavior` | SemanticSearchBehavior.Manual |

### window

| Setting | Default |
|---|---|
| `window.border` | default |
| `window.controlsStyle` | native |
| `window.density.layout` | ModernUIDensity.Default |
| `window.doubleClickIconToClose` | false |
| `window.nativeFullScreen` | true |

### workbench

| Setting | Default |
|---|---|
| `workbench.accounts.showAvatar` | true |
| `workbench.activityBar.autoHide` | false |
| `workbench.agentFirst.enabled` | false |
| `workbench.appearanceCustomization.enabled` | false |
| `workbench.browser.autoReloadOnFileChange` | true |
| `workbench.browser.colorScheme` | system |
| `workbench.browser.dataStorage` | default |
| `workbench.browser.dimOnOverlay` | true |
| `workbench.browser.enableChatTools` | true |
| `workbench.browser.enableRemoteProxy` | product.quality !== 'stable' |
| `workbench.browser.experimentalUserTools.enabled` | false |
| `workbench.browser.maxHistoryEntries` | 200 |
| `workbench.browser.newTabPlacement` | activeGroup |
| `workbench.browser.openLocalhostLinks` | false |
| `workbench.browser.pageZoom` | MATCH_WINDOW_ZOOM_LABEL |
| `workbench.browser.searchEngine` | BrowserSearchEngineId.Bing |
| `workbench.browser.sendElementsToChat.attachImages` | true |
| `workbench.browser.showInTitleBar` | whenOpen |
| `workbench.browser.userAgent` | getDefaultBrowserUserAgent() |
| `workbench.cloudChanges.autoResume` | onReload |
| `workbench.cloudChanges.continueOn` | prompt |
| `workbench.commandPalette.experimental.askChatLocation` | chatView |
| `workbench.commandPalette.experimental.enableNaturalLanguageSearch` | true |
| `workbench.commandPalette.experimental.suggestCommands` | false |
| `workbench.diffEditorAssociations` |  |
| `workbench.editor.experimental.emptyEditorHintOpenInMarkdownEditor` | false |
| `workbench.editor.markdownDefaultEditorInAgentsWindow` | auto |
| `workbench.editor.openLinksInModalOnMiddleClick` | false |
| `workbench.editor.splitInGroupLayout` | horizontal |
| `workbench.editor.tabActionReserveSpace` | true |
| `workbench.editor.useModal` | some |
| `workbench.enableExperiments` | true |
| `workbench.experimental.cloudChanges.autoStore` | off |
| `workbench.experimental.cloudChanges.partialMatches.enabled` | false |
| `workbench.experimental.modernUI` | true |
| `workbench.experimental.modernUIEditorTabStyle` | ModernUIEditorTabStyle.Connected |
| `workbench.experimental.modernUIUppercaseViewHeaders` | false |
| `workbench.experimental.share.enabled` | false |
| `workbench.externalUriOpeners` |  |
| `workbench.fontAliasing` | default |
| `workbench.hover.delay` | isMacintosh ? 1500: 500 |
| `workbench.hover.reducedDelay` | 500 |
| `workbench.modernUIFrostedGlass` | true |
| `workbench.modernUIFrostedGlassOpacity` | see source |
| `workbench.navigationControl.enabled` | true |
| `workbench.panel.output` |  |
| `workbench.productIconTheme` | see source |
| `workbench.reduceTransparency` | off |
| `workbench.remoteIndicator.showExtensionRecommendations` | true |
| `workbench.sash.autoHideGrippers` | true |
| `workbench.sash.autoHideGrippersDelay` | 2000 |
| `workbench.settings.enableNaturalLanguageSearch` | true |
| `workbench.settings.showAISearchToggle` | true |
| `workbench.sizeCustomizations` | {} |
| `workbench.tree.autoCollapseCheckedFolders` | false |
| `workbench.view.showQuietly` |  |
| `workbench.welcomePage.experimentalOnboarding` | true |
| `workbench.welcomePage.preferReducedMotion` | false |
| `workbench.welcomePage.walkthroughs.openOnInstall` | true |
