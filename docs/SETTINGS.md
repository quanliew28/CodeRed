# Settings

VS Code's settings for what CodeRed has, beside what CodeRed reads. Made by `scripts/settings.py` from `microsoft/vscode` at `2b340e82846db589c2575b1aee8aa9edb49c1479` and `app/src/settings.blood`; don't edit it by hand.

"Supported" means the name is read in every layer. Entries are only as checked as their tests and `docs/compat/features.json`; "partly" lists the differences known. A setting that is not here as supported or partly is reported as unused.

Not covered: `terminal.integrated.*`, `task.*`, and settings of extensions other than Git.

| Namespace | Supported | Partly | Not yet | Doesn't apply |
|---|---|---|---|---|
| `breadcrumbs` | 33 | 1 | 0 | 0 |
| `debug` | 33 | 2 | 0 | 0 |
| `editor` | 235 | 18 | 3 | 40 |
| `explorer` | 25 | 1 | 1 | 0 |
| `files` | 26 | 3 | 0 | 0 |
| `git` | 93 | 7 | 4 | 1 |
| `problems` | 6 | 0 | 0 | 0 |
| `scm` | 29 | 1 | 0 | 2 |
| `search` | 31 | 1 | 0 | 3 |
| `window` | 18 | 7 | 4 | 4 |
| `workbench` | 125 | 20 | 4 | 37 |
| `zenMode` | 9 | 0 | 0 | 0 |
| All | 663 | 61 | 16 | 87 |

## Partly

| Setting | Default | What differs |
|---|---|---|
| `breadcrumbs.showEditorType` | true | The picker covers built-in editors only, and a comparison of pictures has no breadcrumbs, so its Set Default (Diff Only) is under Reopen Editor With. |
| `debug.allowBreakpointsEverywhere` | false | There are no debugger extensions to say which languages take breakpoints; a fixed list of programming languages does. |
| `debug.autoExpandLazyVariables` | auto | A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows. |
| `editor.accessibilityPageSize` | 500 | A page of more than 20,000 bytes is cut round the cursor. |
| `editor.allowVariableFonts` | true | A token theme's `fontSize` is drawn but its `fontFamily` isn't; a line is sized once it has been shown, and pinned lines, peeks, difference views and notebook cells keep one size. |
| `editor.allowVariableFontsInAccessibilityMode` | false | As `editor.allowVariableFonts`: `fontSize` only, on lines that have been shown, in editors of one file. |
| `editor.allowVariableLineHeights` | true | A line takes its height once it has been shown; pinned lines, peeks and notebook cells keep the usual one. |
| `editor.codeLens` | true | A lens can run the server's commands, CodeRed's own and going to places it names; not a command only the server's VS Code extension has. |
| `editor.dropIntoEditor.enabled` | true | Only files dragged from the explorer can be dropped into text, not ones from other programs. |
| `editor.fontLigatures` | EditorFontLigatures.OFF | Only macOS turns ligatures and other font features on or off, and one setting holds for every language. |
| `editor.fontWeight` | normal | Only four weights (regular, medium, semibold and bold), so lighter ones are drawn regular, and one weight for every language. |
| `editor.fullwidthCharacterWidth` | font | The peek, the comparison of two texts, notebook cells and the editor of several changes still give a full-width character two columns. |
| `editor.guides.bracketPairs` | false | The five million past which there are no pair guides counts bytes, not upstream's UTF-16 units, so some long non-ASCII files go without. |
| `editor.minimap.markSectionHeaderRegex` | see source | The expression is run by PCRE, which refuses a lookbehind of no fixed length. |
| `editor.pasteAs.enabled` | true | Only text and copied files are read from the clipboard: "Insert HTML" needs ui.desktop to read HTML, and copied pictures aren't offered. |
| `editor.peekWidgetDefaultFocus` | tree | In a peek's code the keys that move, type, copy, undo and save work; suggestions, find and other editor commands don't. |
| `editor.scrollOnMiddleClick` | false | The pointer keeps its shape: Blood's ui.PointerCursor has no all-scroll. |
| `editor.selectionClipboard` | true | On Linux, as upstream, but what's selected is kept within CodeRed's window rather than in the system's primary selection. |
| `editor.suggest.preview` | false | Inlay hints, colour squares and other decorations after the cursor are not shown on text a suggestion has taken down in a wrapped line. |
| `editor.tabFocusMode` | false | The panel's tabs and its buttons are one stop, and buttons inside a view or the Chat view, other than its box, are not reached by Tab. |
| `editor.wrappingStrategy` | simple | `advanced` counts a character by columns until it has been on screen and measured; notebook cells always wrap by columns. |
| `explorer.compactFolders` | true | A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows. |
| `files.autoGuessEncoding` | false | CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text. |
| `files.candidateGuessEncodings` | [] | CodeRed guesses with its own detector, not upstream's jschardet, so the two can differ on short or unusual text. |
| `files.simpleDialog.selectInitialPath` | auto | A screen reader turned on or off is noticed within a second or two on a Mac and Linux (not tried with a real one), and within 30 seconds on Windows. |
| `git.blame.editorDecoration.enabled` | false | The hover has no avatar and no link to the commit on the web, which upstream's GitHub extension adds. |
| `git.blame.editorDecoration.template` | see source | Dates are written as upstream writes them for the locales in app/src/locale_dates.blood; others, Pashto, Dzongkha, Assamese and Central Kurdish among them, get year-month-day. |
| `git.blame.statusBarItem.template` | ${authorName} (${authorDateAgo}) | Dates are written as upstream writes them for the locales in app/src/locale_dates.blood; others, Pashto, Dzongkha, Assamese and Central Kurdish among them, get year-month-day. |
| `git.branchRandomName.dictionary` | ["adjectives", "animals"] | The word lists are CodeRed's own, and shorter. |
| `git.branchRandomName.enable` | false | The word lists are CodeRed's own, and shorter. |
| `git.detectWorktrees` | false | A worktree outside the window's folders is listed only if its folder is trusted. |
| `git.openRepositoryInParentFolders` | prompt | A parent repository whose folder is not trusted is not offered; open and trust that folder instead. |
| `scm.repositories.selectionMode` | multiple | The keyboard reaches another repository's message box only by way of one of its rows, and a merge's ready message is filled in there once it is chosen. |
| `search.ripgrep.maxThreads` | 0 | How many files are read at once; the matching stays on one thread, and 0 means one, which is fastest here. |
| `window.autoDetectColorScheme` | false | A change is noticed within a second or two on a Mac and Linux and within 3 seconds on Windows while the window has the keyboard, not tried with a real change. |
| `window.autoDetectHighContrast` | true | A change is noticed within 3 seconds, not tried with a real one; on Windows light or dark goes by the apps' theme. |
| `window.clickThroughInactive` | true | The click is told apart by coming within 100 ms of the window getting the keyboard; not tried on a real window. |
| `window.density.layout` | ModernUIDensity.Default | The Layout Density menu and its commands are not there. |
| `window.newWindowDimensions` | default | Only the Mac tells where a window is, so elsewhere "inherit" and "offset" give the size alone, and "maximized" sizes the window to the free screen rather than maximizing it. |
| `window.systemColorTheme` | default | What the system is set to is looked up within 3 seconds of a change rather than at once. |
| `window.title` | by platform | `${folderLocation}` is empty: upstream fills it from a label that a remote or an extension provides |
| `workbench.appearanceCustomization.enabled` | false | One list of eight colours and the icons CodeRed draws stands for upstream's popup (no swatches, custom colour, emoji or name field), and only the panel's terminal list shows them. |
| `workbench.diffEditorAssociations` |  | Only Git changes of pictures have a second comparison editor (`imagePreview.previewEditor` or `default`); comparisons from the history and elsewhere are of text. |
| `workbench.editor.dragToOpenWindow` | true | A dragged out editor opens where it is dropped, but never moves into another window under the pointer, and where the system hides window places (Wayland) it opens wherever the system puts it. |
| `workbench.editor.historyBasedLanguageDetection` | true | The guesser, which weighs that history, is not upstream's model. |
| `workbench.editor.languageDetection` | true | A hand-written guesser of 36 languages stands in for the model upstream uses, and was measured only on short snippets written for it. |
| `workbench.editor.mouseBackForwardToNavigate` | true | Mouse buttons 4 and 5 reach CodeRed on macOS only. |
| `workbench.editor.newTabButton` | false | Its menu has the text file and Markdown entries; CodeRed has no chat editor or integrated browser. |
| `workbench.editor.newWindowDimensions` | default | Maximized windows on macOS only, and a file with unsaved text copied into a new window is a second copy there, not one text shared with this window. |
| `workbench.editor.preferHistoryBasedLanguageDetection` | false | The guesser, which weighs that history, is not upstream's model. |
| `workbench.editor.tabActionReserveSpace` | true | With it off, a clean tab under the pointer shows its button over the end of its name rather than growing. |
| `workbench.editorAssociations` |  | Only the text editor (`default`), the notebook editor, the Markdown preview and the picture preview can be named; upstream's Markdown Editor and its audio and video players are not there. |
| `workbench.experimental.modernUI` | true | Off by default, by choice; upstream's is on. Connected panel tabs are drawn as pills, and smaller scroll bars, rounded status items, overlay corners, 28 px section headers, notification row sizes, title bar spacing and the inactive window's shade are not there. |
| `workbench.modernUIFrostedGlass` | true | Nothing behind is blurred: Blood 0.0.30 has no blur within a window, so pop-ups are only see-through. |
| `workbench.modernUIFrostedGlassOpacity` | see source | Nothing behind is blurred: Blood 0.0.30 has no blur within a window, so pop-ups are only see-through. |
| `workbench.productIconTheme` | see source | Only CodeRed's icons with an upstream counterpart are replaced, where two of upstream's share one of ours only one is used, and woff2 fonts are not read. |
| `workbench.reduceMotion` | auto | A change is noticed within 3 seconds rather than at once, not tried with a real one. |
| `workbench.reduceTransparency` | off | Only Modern UI's pop-ups are ever see-through, and `auto` asks the Mac and Windows but not Linux; not tried with a real change. |
| `workbench.sash.autoHideGrippers` | true | The grips go out at once rather than fading. |
| `workbench.secondarySideBar.defaultVisibility` | visibleInWorkspace | While no agent is configured and the setting is not set it stays closed: upstream's Chat view there is GitHub Copilot's, which CodeRed does not have. |
| `workbench.tree.indent` | 8 | the explorer only; its folder marks take the room they always did |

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
| `editor.inlineCompletionsAccessibilityVerbose` | no inline (AI) completions |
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
| `editor.screenReaderAnnounceInlineSuggestion` | no inline (AI) completions |
| `editor.suggest.showCustomcolors` | only extensions that run code use it |
| `editor.suggest.showIssues` | only extensions that run code use it |
| `editor.suggest.showUsers` | only extensions that run code use it |
| `editor.textMateWebAssembly` | there is no browser or WebAssembly |
| `git.githubAuthentication` | there are no online accounts |
| `scm.showInputActionButton` | only extensions that run code use it |
| `scm.structuralDiff.enabled` | only extensions that run code use it |
| `search.searchView.keywordSuggestions` | needs an AI service |
| `search.searchView.semanticSearchBehavior` | needs an AI service |
| `search.useIgnoreFilesInFindFiles` | only extensions that run code use it |
| `window.dialogStyle` | questions are always painted |
| `window.menuStyle` | menus are the system's on a Mac and painted elsewhere |
| `window.nativeTabs` | each window is a process of its own |
| `window.titleBarStyle` | the window has one style of title bar |
| `workbench.accounts.showAvatar` | there are no online accounts |
| `workbench.agentFirst.enabled` | needs an AI service |
| `workbench.browser.autoReloadOnFileChange` | there is no built-in browser |
| `workbench.browser.colorScheme` | there is no built-in browser |
| `workbench.browser.dataStorage` | there is no built-in browser |
| `workbench.browser.dimOnOverlay` | there is no built-in browser |
| `workbench.browser.enableChatTools` | there is no built-in browser |
| `workbench.browser.enableRemoteProxy` | there is no built-in browser |
| `workbench.browser.experimentalUserTools.enabled` | there is no built-in browser |
| `workbench.browser.maxHistoryEntries` | there is no built-in browser |
| `workbench.browser.newTabPlacement` | there is no built-in browser |
| `workbench.browser.openLocalhostLinks` | there is no built-in browser |
| `workbench.browser.pageZoom` | there is no built-in browser |
| `workbench.browser.searchEngine` | there is no built-in browser |
| `workbench.browser.sendElementsToChat.attachImages` | there is no built-in browser |
| `workbench.browser.showInTitleBar` | there is no built-in browser |
| `workbench.browser.userAgent` | there is no built-in browser |
| `workbench.cloudChanges.autoResume` | cloud changes need an online service |
| `workbench.cloudChanges.continueOn` | cloud changes need an online service |
| `workbench.commandPalette.experimental.askChatLocation` | needs an AI service |
| `workbench.commandPalette.experimental.enableNaturalLanguageSearch` | needs an AI service |
| `workbench.commandPalette.experimental.suggestCommands` | needs an AI service |
| `workbench.editor.markdownDefaultEditorInAgentsWindow` | needs an AI service |
| `workbench.enableExperiments` | VS Code's own online experiments |
| `workbench.experimental.cloudChanges.autoStore` | cloud changes need an online service |
| `workbench.experimental.cloudChanges.partialMatches.enabled` | cloud changes need an online service |
| `workbench.experimental.share.enabled` | only extensions that run code use it |
| `workbench.externalUriOpeners` | only extensions that run code use it |
| `workbench.hover.reducedDelay` | only the chat's list of sessions uses it |
| `workbench.panel.output` | part of workbench.view.showQuietly |
| `workbench.remoteIndicator.showExtensionRecommendations` | only extensions that run code use it |
| `workbench.settings.enableNaturalLanguageSearch` | needs an AI service |
| `workbench.settings.showAISearchToggle` | needs an AI service |
| `workbench.tree.autoCollapseCheckedFolders` | only extensions that run code use it |
| `workbench.view.showQuietly` | only extensions that run code use it |
| `workbench.welcomePage.experimentalOnboarding` | needs an AI service |
| `workbench.welcomePage.walkthroughs.openOnInstall` | only extensions that run code use it |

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
| `debug.closeReadonlyTabsOnEnd` | false |
| `debug.confirmOnExit` | never |
| `debug.console.acceptSuggestionOnEnter` | off |
| `debug.console.closeOnEnd` | false |
| `debug.console.collapseIdenticalLines` | true |
| `debug.console.filters` | {} |
| `debug.console.fontFamily` | default |
| `debug.console.fontSize` | isMacintosh ? 12: 14 |
| `debug.console.historySuggestions` | true |
| `debug.console.lineHeight` | 0 |
| `debug.console.maximumLines` | 10000 |
| `debug.console.wordWrap` | true |
| `debug.disassemblyView.closeOnEnd` | true |
| `debug.disassemblyView.showSourceCode` | true |
| `debug.enableStatusBarColor` | true |
| `debug.focusEditorOnBreak` | true |
| `debug.focusWindowOnBreak` | true |
| `debug.gutterMiddleClickAction` | logpoint |
| `debug.hideLauncherWhileDebugging` | false |
| `debug.hideSlowPreLaunchWarning` | false |
| `debug.inlineValues` | auto |
| `debug.onTaskErrors` | prompt |
| `debug.openDebug` | openOnDebugBreak |
| `debug.openExplorerOnEnd` | false |
| `debug.saveBeforeStart` | allEditorsInActiveGroup |
| `debug.showBreakpointsInOverviewRuler` | false |
| `debug.showInStatusBar` | onFirstSessionStart |
| `debug.showInlineBreakpointCandidates` | true |
| `debug.showSubSessionsInToolBar` | false |
| `debug.showVariableTypes` | false |
| `debug.terminal.clearBeforeReusing` | false |
| `debug.toolBarLocation` | floating |

### editor

| Setting | Default |
|---|---|
| `editor.acceptSuggestionOnCommitCharacter` | true |
| `editor.acceptSuggestionOnEnter` | on |
| `editor.autoClosingBrackets` | languageDefined |
| `editor.autoClosingComments` | languageDefined |
| `editor.autoClosingDelete` | auto |
| `editor.autoClosingOvertype` | auto |
| `editor.autoClosingQuotes` | languageDefined |
| `editor.autoIndent` | EditorAutoIndentStrategy.Full |
| `editor.autoIndentOnPaste` | false |
| `editor.autoIndentOnPasteWithinString` | true |
| `editor.autoSurround` | languageDefined |
| `editor.bracketPairColorization.enabled` | true |
| `editor.bracketPairColorization.independentColorPoolPerBracketType` | false |
| `editor.codeActionWidget.includeNearbyQuickFixes` | true |
| `editor.codeActionWidget.showHeaders` | true |
| `editor.codeActions.triggerOnFocusChange` | false |
| `editor.codeActionsOnSave` | {} |
| `editor.codeLensFontFamily` | "" |
| `editor.codeLensFontSize` | 0 |
| `editor.colorDecorators` | true |
| `editor.colorDecoratorsActivatedOn` | clickAndHover |
| `editor.colorDecoratorsLimit` | 500 |
| `editor.columnSelection` | false |
| `editor.comments.ignoreEmptyLines` | true |
| `editor.comments.insertSpace` | true |
| `editor.cursorBlinking` | blink |
| `editor.cursorHeight` | 0 |
| `editor.cursorShape` | square |
| `editor.cursorSmoothCaretAnimation` | off |
| `editor.cursorStyle` | TextEditorCursorStyle.Line |
| `editor.cursorSurroundingLines` | 0 |
| `editor.cursorSurroundingLinesStyle` | default |
| `editor.cursorWidth` | 0 |
| `editor.defaultColorDecorators` | auto |
| `editor.definitionLinkOpensInPeek` | false |
| `editor.detectIndentation` | true |
| `editor.doubleClickSelectsBlock` | true |
| `editor.dragAndDrop` | true |
| `editor.dropIntoEditor.preferences` | [] |
| `editor.dropIntoEditor.showDropSelector` | afterDrop |
| `editor.emptySelectionClipboard` | true |
| `editor.fastScrollSensitivity` | 5 |
| `editor.find.addExtraSpaceOnTop` | true |
| `editor.find.autoFindInSelection` | never |
| `editor.find.closeOnResult` | false |
| `editor.find.cursorMoveOnType` | true |
| `editor.find.findOnType` | true |
| `editor.find.globalFindClipboard` | false |
| `editor.find.history` | workspace |
| `editor.find.loop` | true |
| `editor.find.replaceHistory` | workspace |
| `editor.find.seedSearchStringFromSelection` | always |
| `editor.folding` | true |
| `editor.foldingHighlight` | true |
| `editor.foldingImportsByDefault` | false |
| `editor.foldingMaximumRegions` | 5000 |
| `editor.foldingStrategy` | auto |
| `editor.fontFamily` | by platform |
| `editor.fontSize` | 12 on macOS, else 14 |
| `editor.formatOnPaste` | false |
| `editor.formatOnSave` |  |
| `editor.formatOnSaveMode` | file |
| `editor.formatOnType` | false |
| `editor.glyphMargin` | true |
| `editor.gotoLocation.alternativeDeclarationCommand` | editor.action.goToReferences |
| `editor.gotoLocation.alternativeDefinitionCommand` | editor.action.goToReferences |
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
| `editor.inlayHints.enabled` | on |
| `editor.inlayHints.fontFamily` | "" |
| `editor.inlayHints.fontSize` | 0 |
| `editor.inlayHints.maximumLength` | 43 |
| `editor.inlayHints.padding` | false |
| `editor.insertSpaces` | true |
| `editor.language.brackets` | null |
| `editor.language.colorizedBracketPairs` | null |
| `editor.largeFileOptimizations` | true |
| `editor.letterSpacing` | 0 on macOS, else 0 |
| `editor.lightbulb.enabled` | ShowLightbulbIconMode.OnCode |
| `editor.lineHeight` | 0 |
| `editor.lineNumbers` | on |
| `editor.lineNumbersMinChars` | 5 |
| `editor.linkedEditing` | false |
| `editor.links` | true |
| `editor.matchBrackets` | always |
| `editor.maxTokenizationLineLength` | 20_000 |
| `editor.minimap.autohide` | none |
| `editor.minimap.enabled` | true |
| `editor.minimap.maxColumn` | 120 |
| `editor.minimap.renderCharacters` | true |
| `editor.minimap.scale` | 1 |
| `editor.minimap.sectionHeaderFontSize` | 9 |
| `editor.minimap.sectionHeaderLetterSpacing` | 1 |
| `editor.minimap.showMarkSectionHeaders` | true |
| `editor.minimap.showRegionSectionHeaders` | true |
| `editor.minimap.showSlider` | mouseover |
| `editor.minimap.side` | right |
| `editor.minimap.size` | proportional |
| `editor.mouseMiddleClickAction` | default |
| `editor.mouseWheelScrollSensitivity` | 1 |
| `editor.mouseWheelZoom` | false |
| `editor.multiCursorLimit` | 10000 |
| `editor.multiCursorMergeOverlapping` | true |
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
| `editor.pasteAs.preferences` | [] |
| `editor.pasteAs.showPasteSelector` | afterPaste |
| `editor.quickSuggestions` | defaults |
| `editor.quickSuggestionsDelay` | 10 |
| `editor.rename.enablePreview` | true |
| `editor.renameOnType` | false |
| `editor.renderControlCharacters` | true |
| `editor.renderFinalNewline` | dimmed on Linux, else on |
| `editor.renderLineHighlight` | line |
| `editor.renderLineHighlightOnlyWhenFocus` | false |
| `editor.renderWhitespace` | selection |
| `editor.roundedSelection` | true |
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
| `editor.smoothScrolling` | false |
| `editor.snippetSuggestions` | inline |
| `editor.snippets.codeActions.enabled` | true |
| `editor.stablePeek` | false |
| `editor.stickyScroll.defaultModel` | outlineModel |
| `editor.stickyScroll.enabled` | true |
| `editor.stickyScroll.maxLineCount` | 5 |
| `editor.stickyScroll.scrollWithEditor` | true |
| `editor.stickyTabStops` | false |
| `editor.suggest.filterGraceful` | true |
| `editor.suggest.filteredTypes` |  |
| `editor.suggest.insertMode` | insert |
| `editor.suggest.localityBonus` | false |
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
| `editor.suggest.showInlineDetails` | true |
| `editor.suggest.showInterfaces` | true |
| `editor.suggest.showKeywords` | true |
| `editor.suggest.showMethods` | true |
| `editor.suggest.showModules` | true |
| `editor.suggest.showOperators` | true |
| `editor.suggest.showProperties` | true |
| `editor.suggest.showReferences` | true |
| `editor.suggest.showSnippets` | true |
| `editor.suggest.showStatusBar` | false |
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
| `editor.unusualLineTerminators` | prompt |
| `editor.useTabStops` | true |
| `editor.wordBasedSuggestions` | offWithInlineSuggestions |
| `editor.wordBreak` | normal |
| `editor.wordSeparators` | the usual separators |
| `editor.wordWrap` | off |
| `editor.wordWrapColumn` | 80 |
| `editor.wordWrapIndicator` | false |
| `editor.wrapOnEscapedLineFeeds` | false |
| `editor.wrappingIndent` | same |

### explorer

| Setting | Default |
|---|---|
| `explorer.autoReveal` | true |
| `explorer.autoRevealExclude` | an object |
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
| `files.participants.timeout` | 60000 |
| `files.readonlyExclude` | {} |
| `files.readonlyFromPermissions` | false |
| `files.readonlyInclude` | {} |
| `files.refactoring.autoSave` | true |
| `files.restoreUndoStack` | true |
| `files.saveConflictResolution` | askUser |
| `files.simpleDialog.enable` | false |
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
| `git.blame.statusBarItem.enabled` | true |
| `git.branchPrefix` | "" |
| `git.branchProtection` | [] |
| `git.branchProtectionPrompt` | alwaysPrompt |
| `git.branchSortOrder` | committerdate |
| `git.branchValidationRegex` | "" |
| `git.branchWhitespaceChar` | - |
| `git.checkoutType` | ["local", "remote", "tags"] |
| `git.closeDiffOnOperation` | false |
| `git.commandsToLog` | [] |
| `git.commitShortHashLength` | 7 |
| `git.confirmEmptyCommits` | true |
| `git.confirmForcePush` | true |
| `git.confirmNoVerifyCommit` | true |
| `git.confirmSync` | true |
| `git.countBadge` | all |
| `git.decorations.enabled` | true |
| `git.defaultBranchName` | main |
| `git.defaultCloneDirectory` | null |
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
| `git.mergeEditor` | false |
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
| `git.showActionButton` | an object |
| `git.showCommitInput` | true |
| `git.showInlineOpenFileAction` | true |
| `git.showProgress` | true |
| `git.showPushSuccessNotification` | false |
| `git.showReferenceDetails` | true |
| `git.similarityThreshold` | 50 |
| `git.smartCommitChanges` | all |
| `git.statusLimit` | 10000 |
| `git.suggestSmartCommit` | true |
| `git.supportCancellation` | false |
| `git.terminalGitEditor` | false |
| `git.timeline.date` | committed |
| `git.timeline.showAuthor` | true |
| `git.timeline.showUncommitted` | false |
| `git.untrackedChanges` | mixed |
| `git.useCommitInputAsStashMessage` | false |
| `git.useEditorAsCommitInput` | true |
| `git.useForcePushIfIncludes` | true |
| `git.useForcePushWithLease` | true |
| `git.verboseCommit` | false |
| `git.worktreeIncludeFiles` | [] |
| `git.worktreeSymlinkFolders` | [] |

### problems

| Setting | Default |
|---|---|
| `problems.autoReveal` | true |
| `problems.decorations.enabled` | true |
| `problems.defaultViewMode` | tree |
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
| `scm.diffDecorationsGutterAction` | diff |
| `scm.diffDecorationsGutterPattern` | {'added': false, 'modified': true} |
| `scm.diffDecorationsGutterVisibility` | always |
| `scm.diffDecorationsGutterWidth` | 3 |
| `scm.diffDecorationsIgnoreTrimWhitespace` | false |
| `scm.graph.badges` | filter |
| `scm.graph.pageOnScroll` | true |
| `scm.graph.pageSize` | 50 |
| `scm.graph.showIncomingChanges` | true |
| `scm.graph.showOutgoingChanges` | true |
| `scm.inputFontFamily` | default |
| `scm.inputFontSize` | 13 |
| `scm.inputMaxLineCount` | 10 |
| `scm.inputMinLineCount` | 1 |
| `scm.providerCountBadge` | hidden |
| `scm.repositories.explorer` | false |
| `scm.repositories.sortOrder` | discovery time |
| `scm.repositories.visible` | 10 |
| `scm.showActionButton` | true |
| `scm.workingSets.default` | current |
| `scm.workingSets.enabled` | false |

### search

| Setting | Default |
|---|---|
| `search.actionsPosition` | right |
| `search.collapseResults` | alwaysExpand |
| `search.decorations.badges` | true |
| `search.decorations.colors` | true |
| `search.defaultViewMode` | ViewMode.List |
| `search.exclude` | an object |
| `search.experimental.closedNotebookRichContentResults` | false |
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
| `search.searchEditor.reusePriorSearchConfiguration` | false |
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
| `window.commandCenter` | true |
| `window.confirmBeforeClose` | see source |
| `window.confirmSaveUntitledWorkspace` | true |
| `window.customMenuBarAltFocus` | true |
| `window.customTitleBarVisibility` | auto |
| `window.density.editorTabHeight` | default |
| `window.enableMenuBarMnemonics` | true |
| `window.menuBarVisibility` | classic |
| `window.newWindowProfile` | null |
| `window.openFilesInNewWindow` | off |
| `window.openFoldersInNewWindow` | default |
| `window.openWithoutArgumentsInNewWindow` | isMacintosh ? 'off': 'on' |
| `window.restoreFullscreen` | false |
| `window.restoreWindows` | all |
| `window.titleSeparator` | defaultWindowTitleSeparator |
| `window.zoomLevel` | 0 |
| `window.zoomPerWindow` | true |

### workbench

| Setting | Default |
|---|---|
| `workbench.activityBar.autoHide` | false |
| `workbench.activityBar.compact` | false |
| `workbench.activityBar.iconClickBehavior` | toggle |
| `workbench.activityBar.location` | default |
| `workbench.colorCustomizations` | {} |
| `workbench.colorTheme` | the dark theme |
| `workbench.commandPalette.history` | 50 |
| `workbench.commandPalette.preserveInput` | false |
| `workbench.commandPalette.showAskInChat` | true |
| `workbench.editor.alwaysShowEditorActions` | false |
| `workbench.editor.autoExpandMinimizedGroups` | true |
| `workbench.editor.autoLockGroups` | defaultAutoLockGroupConfiguration |
| `workbench.editor.centeredLayoutAutoResize` | true |
| `workbench.editor.centeredLayoutFixedWidth` | false |
| `workbench.editor.closeEmptyGroups` | true |
| `workbench.editor.closeOnFileDelete` | false |
| `workbench.editor.decorations.badges` | true |
| `workbench.editor.decorations.colors` | true |
| `workbench.editor.defaultBinaryEditor` | "" |
| `workbench.editor.doubleClickTabToToggleEditorGroupSizes` | expand |
| `workbench.editor.editorActionsLocation` | default |
| `workbench.editor.empty.hint` | text |
| `workbench.editor.enablePreview` | true |
| `workbench.editor.enablePreviewFromCodeNavigation` | false |
| `workbench.editor.enablePreviewFromQuickOpen` | false |
| `workbench.editor.experimental.emptyEditorHintActions` | true |
| `workbench.editor.focusRecentEditorAfterClose` | true |
| `workbench.editor.hiddenEditorTypes` | [] |
| `workbench.editor.highlightModifiedTabs` | false |
| `workbench.editor.labelFormat` | default |
| `workbench.editor.languageDetectionHints` | an object |
| `workbench.editor.limit.enabled` | false |
| `workbench.editor.limit.excludeDirty` | false |
| `workbench.editor.limit.perEditorGroup` | false |
| `workbench.editor.limit.value` | 10 |
| `workbench.editor.navigationScope` | default |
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
| `workbench.editor.splitInGroupLayout` | horizontal |
| `workbench.editor.splitOnDragAndDrop` | true |
| `workbench.editor.splitSizing` | auto |
| `workbench.editor.swipeToNavigate` | false |
| `workbench.editor.tabActionCloseVisibility` | true |
| `workbench.editor.tabActionLocation` | right |
| `workbench.editor.tabActionUnpinVisibility` | true |
| `workbench.editor.tabSizing` | fit |
| `workbench.editor.tabSizingFixedMaxWidth` | 160 |
| `workbench.editor.tabSizingFixedMinWidth` | 50 |
| `workbench.editor.titleScrollbarSizing` | default |
| `workbench.editor.titleScrollbarVisibility` | auto |
| `workbench.editor.untitled.labelFormat` | content |
| `workbench.editor.useModal` | some |
| `workbench.editor.wrapTabs` | false |
| `workbench.editorLargeFileConfirmation` | see source |
| `workbench.experimental.modernUIEditorTabStyle` | ModernUIEditorTabStyle.Connected |
| `workbench.experimental.modernUIUppercaseViewHeaders` | false |
| `workbench.externalBrowser` |  |
| `workbench.hover.delay` | isMacintosh ? 1500: 500 |
| `workbench.iconTheme` | Seti |
| `workbench.layoutControl.enabled` | true |
| `workbench.layoutControl.type` | both |
| `workbench.list.defaultFindMatchType` | fuzzy |
| `workbench.list.defaultFindMode` | highlight |
| `workbench.list.fastScrollSensitivity` | 5 |
| `workbench.list.horizontalScrolling` | false |
| `workbench.list.keyboardNavigation` | highlight |
| `workbench.list.mouseWheelScrollSensitivity` | 1 |
| `workbench.list.multiSelectModifier` | ctrlCmd |
| `workbench.list.openMode` | singleClick |
| `workbench.list.scrollByPage` | false |
| `workbench.list.smoothScrolling` | false |
| `workbench.list.typeNavigationMode` | automatic |
| `workbench.localHistory.enabled` | true |
| `workbench.localHistory.exclude` |  |
| `workbench.localHistory.maxFileEntries` | 50 |
| `workbench.localHistory.maxFileSize` | 256 |
| `workbench.localHistory.mergeWindow` | 10 |
| `workbench.navigationControl.enabled` | true |
| `workbench.notifications.position` | NotificationsPosition.BOTTOM_RIGHT |
| `workbench.notifications.showInTitleBar` | true |
| `workbench.panel.defaultLocation` | bottom |
| `workbench.panel.opensMaximized` | preserve |
| `workbench.panel.showLabels` | true |
| `workbench.preferredDarkColorTheme` | see source |
| `workbench.preferredHighContrastColorTheme` | see source |
| `workbench.preferredHighContrastLightColorTheme` | see source |
| `workbench.preferredLightColorTheme` | see source |
| `workbench.quickOpen.closeOnFocusLost` | true |
| `workbench.quickOpen.preserveInput` | false |
| `workbench.sash.autoHideGrippersDelay` | 2000 |
| `workbench.sash.hoverDelay` | 300 |
| `workbench.sash.size` | isIOS ? 20: 4 |
| `workbench.secondarySideBar.forceMaximized` | false |
| `workbench.secondarySideBar.showLabels` | true |
| `workbench.settings.alwaysShowAdvancedSettings` | product.quality !== 'stable' |
| `workbench.settings.applyToAllProfiles` | [] |
| `workbench.settings.editor` | ui |
| `workbench.settings.openDefaultKeybindings` | false |
| `workbench.settings.openDefaultSettings` | false |
| `workbench.settings.settingsSearchTocBehavior` | filter |
| `workbench.settings.useSplitJSON` | false |
| `workbench.shadows` | true |
| `workbench.sideBar.location` | left |
| `workbench.sizeCustomizations` | {} |
| `workbench.startupEditor` | welcomePage |
| `workbench.statusBar.visible` | true |
| `workbench.tips.enabled` | true |
| `workbench.tree.collapseRecursive` | false |
| `workbench.tree.enableStickyScroll` | true |
| `workbench.tree.expandMode` | singleClick |
| `workbench.tree.renderIndentGuides` | onHover |
| `workbench.tree.stickyScrollMaxItemCount` | 7 |
| `workbench.trustedDomains.promptInTrustedWorkspace` | false |
| `workbench.view.alwaysShowHeaderActions` | false |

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
| `zenMode.silentNotifications` | true |

## Not yet

### editor

| Setting | Default |
|---|---|
| `editor.copyWithSyntaxHighlighting` | true |
| `editor.fontVariations` | EditorFontVariations.OFF |
| `editor.wordSegmenterLocales` | defaults |

### explorer

| Setting | Default |
|---|---|
| `explorer.autoOpenDroppedFile` | true |

### git

| Setting | Default |
|---|---|
| `git.addAICoAuthor` | off |
| `git.confirmCommittedDelete` | true |
| `git.terminalAuthentication` | true |
| `git.useIntegratedAskPass` | true |

### window

| Setting | Default |
|---|---|
| `window.border` | default |
| `window.controlsStyle` | native |
| `window.doubleClickIconToClose` | false |
| `window.nativeFullScreen` | true |

### workbench

| Setting | Default |
|---|---|
| `workbench.editor.experimental.emptyEditorHintOpenInMarkdownEditor` | false |
| `workbench.editor.openLinksInModalOnMiddleClick` | false |
| `workbench.fontAliasing` | default |
| `workbench.welcomePage.preferReducedMotion` | false |
