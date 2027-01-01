# Settings

VS Code's settings for what CodeRed has, beside what CodeRed reads. Made by `scripts/settings.py` from `microsoft/vscode` at `2b340e82846db589c2575b1aee8aa9edb49c1479` and `app/src/settings.blood`; don't edit it by hand.

"Supported" means the name is read in every layer. Entries are only as checked as their tests and `docs/compat/features.json`; "partly" lists the differences known. A setting that is not here as supported or partly is reported as unused.

Not covered: `terminal.integrated.*`, `task.*`, and settings of extensions other than Git.

| Namespace | Supported | Partly | Not yet | Doesn't apply |
|---|---|---|---|---|
| `breadcrumbs` | 33 | 1 | 0 | 0 |
| `debug` | 15 | 6 | 14 | 0 |
| `editor` | 152 | 6 | 103 | 35 |
| `explorer` | 19 | 1 | 7 | 0 |
| `files` | 19 | 4 | 6 | 0 |
| `git` | 47 | 6 | 52 | 0 |
| `problems` | 5 | 0 | 1 | 0 |
| `scm` | 9 | 0 | 23 | 0 |
| `search` | 14 | 2 | 19 | 0 |
| `window` | 10 | 1 | 18 | 4 |
| `workbench` | 42 | 9 | 135 | 0 |
| `zenMode` | 8 | 1 | 0 | 0 |
| All | 373 | 37 | 378 | 39 |

## Partly

| Setting | Default | What differs |
|---|---|---|
| `breadcrumbs.showEditorType` | true | The picker covers built-in editors only and lacks default and open-to-side choices. |
| `debug.console.fontFamily` | default | Rows of a proportional font are wrapped by an approximate width. |
| `debug.gutterMiddleClickAction` | logpoint | `triggeredBreakpoint` does nothing, and neither does a middle click on a breakpoint. |
| `debug.onTaskErrors` | prompt | The question has no "Remember my choice". |
| `debug.saveBeforeStart` | allEditorsInActiveGroup | Saving an untitled editor asks for its name without holding the session back. |
| `debug.showInStatusBar` | onFirstSessionStart | The launch configuration's folder isn't named. |
| `debug.toolBarLocation` | floating | `commandCenter` shows the floating toolbar; there is no command center. |
| `editor.cursorBlinking` | blink | `smooth`, `phase` and `expand` blink as `blink` does |
| `editor.foldingMaximumRegions` | 5000 | Nothing says that the limit was reached. |
| `editor.padding.top` | 0 | The minimap does not leave the same room above its first line. |
| `editor.suggest.showInlineDetails` | true | There is no separate details pane, so turning inline details off hides details altogether. |
| `editor.suggest.showStatusBar` | false | Shows the Insert/Select action only; there are no separate insert/replace ranges or resolvable details for Replace and Show More/Less. |
| `editor.useTabStops` | true | Indenting does not realign a line that an `onEnter` rule put off its tab stop, such as one continuing a block comment. |
| `explorer.autoRevealExclude` | an object | Uses the CodeRed glob matcher, which supports a subset of VS Code patterns. |
| `files.readonlyExclude` | {} | Remote files are not covered. |
| `files.readonlyFromPermissions` | false | Remote files are not covered. |
| `files.readonlyInclude` | {} | Remote files are not covered. |
| `files.trimTrailingWhitespaceInRegexAndStrings` | true | Goes by what's coloured as a string; regular expressions coloured otherwise are trimmed. |
| `git.branchProtection` | [] | Patterns are matched by the CodeRed glob matcher, which has no extglobs, and no extension can add protected branches. |
| `git.checkoutType` | ["local", "remote", "tags"] | Remote branches with a local branch of the same name are left out, and the list has no commands of its own. |
| `git.inputValidation` | false | Warns in one line under the commit message, about the line with the cursor; no underlines in the box and no quick fix to wrap lines. |
| `git.inputValidationLength` | 72 | As git.inputValidation: only the line with the cursor is reported. |
| `git.inputValidationSubjectLength` | 50 | As git.inputValidation: only the line with the cursor is reported. |
| `git.path` | null | Relative paths are always ignored, and a file is not asked for its version before it is used. |
| `search.quickAccess.preserveInput` | false | Quick Search (the `%` quick access provider) is not implemented; the name is read and scoped, but there is no Quick Search input to restore |
| `search.useIgnoreFilesInFindFiles` | false | CodeRed has no extension host or `workspace.findFiles` API; the name is read and scoped and `App.find_files_heeds_ignores` mirrors the policy, but no API call uses it |
| `window.title` | by platform | `${remoteName}` and `${folderLocation}` are empty |
| `workbench.editor.centeredLayoutFixedWidth` | false | The centred column cannot be resized by dragging, so a fixed width is always the initial 900 points. |
| `workbench.editor.decorations.badges` | true | Only Git status and problem marks decorate tabs; there are no extension decorations. |
| `workbench.editor.decorations.colors` | true | Only Git status and problem marks decorate tabs; there are no extension decorations. |
| `workbench.editor.restoreViewState` | true | Keeps the main cursor and scroll position of closed editors until CodeRed quits, not folds or further cursors, and not across restarts; session restore keeps the places of open tabs whatever the setting says. |
| `workbench.editor.sharedViewState` | false | Shares the main cursor and scroll position of editors closed since CodeRed started, and nothing else. |
| `workbench.editor.titleScrollbarSizing` | default | Applies to the tab scroll bar; breadcrumbs have no scroll bar. |
| `workbench.editor.titleScrollbarVisibility` | auto | Applies to the tab scroll bar, which in auto shows while the pointer is over the tabs and does not fade; breadcrumbs have none. |
| `workbench.editor.untitled.labelFormat` | content | Names untitled editors in their tabs and the window title; other lists keep Untitled-N. |
| `workbench.tree.indent` | 8 | the explorer only; its folder marks take the room they always did |
| `zenMode.silentNotifications` | true | Hides non-prompt messages including errors because notifications lack severity. |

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
| `debug.confirmOnExit` | never |
| `debug.console.closeOnEnd` | false |
| `debug.console.collapseIdenticalLines` | true |
| `debug.console.fontSize` | isMacintosh ? 12: 14 |
| `debug.console.lineHeight` | 0 |
| `debug.console.maximumLines` | 10000 |
| `debug.console.wordWrap` | true |
| `debug.enableStatusBarColor` | true |
| `debug.focusEditorOnBreak` | true |
| `debug.focusWindowOnBreak` | true |
| `debug.hideLauncherWhileDebugging` | false |
| `debug.openDebug` | openOnDebugBreak |
| `debug.openExplorerOnEnd` | false |
| `debug.showBreakpointsInOverviewRuler` | false |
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
| `editor.autoSurround` | languageDefined |
| `editor.bracketPairColorization.enabled` | true |
| `editor.bracketPairColorization.independentColorPoolPerBracketType` | false |
| `editor.codeActionsOnSave` | {} |
| `editor.columnSelection` | false |
| `editor.comments.ignoreEmptyLines` | true |
| `editor.comments.insertSpace` | true |
| `editor.cursorHeight` | 0 |
| `editor.cursorStyle` | TextEditorCursorStyle.Line |
| `editor.cursorSurroundingLines` | 0 |
| `editor.cursorSurroundingLinesStyle` | default |
| `editor.cursorWidth` | 0 |
| `editor.detectIndentation` | true |
| `editor.dragAndDrop` | true |
| `editor.emptySelectionClipboard` | true |
| `editor.fastScrollSensitivity` | 5 |
| `editor.find.autoFindInSelection` | never |
| `editor.find.closeOnResult` | false |
| `editor.find.cursorMoveOnType` | true |
| `editor.find.findOnType` | true |
| `editor.find.loop` | true |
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
| `editor.gotoLocation.multipleDeclarations` | peek |
| `editor.gotoLocation.multipleDefinitions` | peek |
| `editor.gotoLocation.multipleImplementations` | peek |
| `editor.gotoLocation.multipleReferences` | peek |
| `editor.gotoLocation.multipleTypeDefinitions` | peek |
| `editor.guides.highlightActiveIndentation` | true |
| `editor.guides.indentation` | true |
| `editor.hideCursorInOverviewRuler` | false |
| `editor.hover.above` | true |
| `editor.hover.delay` | 300 |
| `editor.hover.enabled` | on |
| `editor.hover.hidingDelay` | 300 |
| `editor.hover.sticky` | true |
| `editor.indentSize` | tabSize |
| `editor.insertSpaces` | true |
| `editor.lightbulb.enabled` | ShowLightbulbIconMode.OnCode |
| `editor.lineHeight` | 0 |
| `editor.lineNumbers` | on |
| `editor.lineNumbersMinChars` | 5 |
| `editor.matchBrackets` | always |
| `editor.minimap.autohide` | none |
| `editor.minimap.enabled` | true |
| `editor.minimap.maxColumn` | 120 |
| `editor.minimap.scale` | 1 |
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
| `editor.overtypeCursorStyle` | TextEditorCursorStyle.Block |
| `editor.overtypeOnPaste` | true |
| `editor.overviewRulerBorder` | true |
| `editor.overviewRulerLanes` | 3 |
| `editor.padding.bottom` | 0 |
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
| `editor.selectionHighlight` | true |
| `editor.selectionHighlightMaxLength` | 200 |
| `editor.semanticHighlighting.enabled` | configuredByTheme |
| `editor.semanticTokenColorCustomizations` | {} |
| `editor.showFoldingControls` | mouseover |
| `editor.smartSelect.selectLeadingAndTrailingWhitespace` | true |
| `editor.smartSelect.selectSubwords` | true |
| `editor.snippetSuggestions` | inline |
| `editor.stickyScroll.defaultModel` | outlineModel |
| `editor.stickyScroll.enabled` | true |
| `editor.stickyScroll.maxLineCount` | 5 |
| `editor.stickyScroll.scrollWithEditor` | true |
| `editor.stickyTabStops` | false |
| `editor.suggest.reopenOnDelete` | false |
| `editor.suggest.selectionMode` | always |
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
| `editor.suggestOnTriggerCharacters` | true |
| `editor.tabCompletion` | off |
| `editor.tabSize` | 4 |
| `editor.tokenColorCustomizations` | {} |
| `editor.trimAutoWhitespace` | true |
| `editor.trimWhitespaceOnDelete` | false |
| `editor.unfoldOnClickAfterEndOfLine` | false |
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
| `explorer.fileNesting.enabled` | false |
| `explorer.fileNesting.expand` | true |
| `explorer.fileNesting.patterns` | an object |
| `explorer.incrementalNaming` | simple |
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
| `files.refactoring.autoSave` | true |
| `files.restoreUndoStack` | true |
| `files.saveConflictResolution` | askUser |
| `files.trimFinalNewlines` | false |
| `files.trimTrailingWhitespace` | false |
| `files.watcherExclude` | an object |

### git

| Setting | Default |
|---|---|
| `git.allowForcePush` | false |
| `git.allowNoVerifyCommit` | false |
| `git.alwaysShowStagedChangesResourceGroup` | false |
| `git.alwaysSignOff` | false |
| `git.autoStash` | false |
| `git.autofetch` | false |
| `git.autofetchPeriod` | 180 |
| `git.autorefresh` | true |
| `git.branchPrefix` | "" |
| `git.branchProtectionPrompt` | alwaysPrompt |
| `git.branchSortOrder` | committerdate |
| `git.branchValidationRegex` | "" |
| `git.branchWhitespaceChar` | - |
| `git.confirmEmptyCommits` | true |
| `git.confirmForcePush` | true |
| `git.confirmNoVerifyCommit` | true |
| `git.confirmSync` | true |
| `git.countBadge` | all |
| `git.decorations.enabled` | true |
| `git.defaultBranchName` | main |
| `git.discardUntrackedChangesToTrash` | true |
| `git.enableCommitSigning` | false |
| `git.enableSmartCommit` | false |
| `git.enableStatusBarSync` | true |
| `git.enabled` | true |
| `git.fetchOnPull` | false |
| `git.followTagsWhenSync` | false |
| `git.ignoreSubmodules` | false |
| `git.openDiffOnClick` | true |
| `git.postCommitCommand` | none |
| `git.promptToSaveFilesBeforeCommit` | always |
| `git.pruneOnFetch` | false |
| `git.pullBeforeCheckout` | false |
| `git.pullTags` | true |
| `git.rebaseWhenSync` | false |
| `git.replaceTagsWhenPull` | false |
| `git.requireGitUserConfig` | true |
| `git.showCommitInput` | true |
| `git.showInlineOpenFileAction` | true |
| `git.showPushSuccessNotification` | false |
| `git.similarityThreshold` | 50 |
| `git.smartCommitChanges` | all |
| `git.statusLimit` | 10000 |
| `git.suggestSmartCommit` | true |
| `git.untrackedChanges` | mixed |
| `git.useForcePushIfIncludes` | true |
| `git.useForcePushWithLease` | true |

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
| `scm.countBadge` | all |
| `scm.defaultViewSortKey` | path |
| `scm.diffDecorations` | all |
| `scm.diffDecorationsGutterVisibility` | always |
| `scm.diffDecorationsGutterWidth` | 3 |
| `scm.diffDecorationsIgnoreTrimWhitespace` | false |
| `scm.inputFontSize` | 13 |
| `scm.inputMaxLineCount` | 10 |
| `scm.inputMinLineCount` | 1 |

### search

| Setting | Default |
|---|---|
| `search.collapseResults` | alwaysExpand |
| `search.exclude` | an object |
| `search.maxResults` | DEFAULT_MAX_SEARCH_RESULTS |
| `search.quickOpen.history.filterSortOrder` | default |
| `search.quickOpen.includeHistory` | true |
| `search.searchOnType` | true |
| `search.searchOnTypeDebouncePeriod` | 300 |
| `search.seedWithNearestWord` | false |
| `search.showLineNumbers` | false |
| `search.smartCase` | false |
| `search.sortOrder` | SearchSortOrder.Default |
| `search.useGlobalIgnoreFiles` | false |
| `search.useIgnoreFiles` | true |
| `search.useParentIgnoreFiles` | false |

### window

| Setting | Default |
|---|---|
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
| `workbench.activityBar.location` | default |
| `workbench.colorCustomizations` | {} |
| `workbench.colorTheme` | the dark theme |
| `workbench.editor.autoExpandMinimizedGroups` | true |
| `workbench.editor.centeredLayoutAutoResize` | true |
| `workbench.editor.closeEmptyGroups` | true |
| `workbench.editor.closeOnFileDelete` | false |
| `workbench.editor.doubleClickTabToToggleEditorGroupSizes` | expand |
| `workbench.editor.enablePreview` | true |
| `workbench.editor.enablePreviewFromCodeNavigation` | false |
| `workbench.editor.enablePreviewFromQuickOpen` | false |
| `workbench.editor.focusRecentEditorAfterClose` | true |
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
| `workbench.editor.revealIfOpen` | false |
| `workbench.editor.scrollToSwitchTabs` | false |
| `workbench.editor.showIcons` | true |
| `workbench.editor.showTabIndex` | false |
| `workbench.editor.showTabs` | multiple |
| `workbench.editor.splitSizing` | auto |
| `workbench.editor.tabActionCloseVisibility` | true |
| `workbench.editor.tabActionLocation` | right |
| `workbench.editor.tabActionUnpinVisibility` | true |
| `workbench.editor.tabSizing` | fit |
| `workbench.editor.tabSizingFixedMaxWidth` | 160 |
| `workbench.editor.tabSizingFixedMinWidth` | 50 |
| `workbench.editor.wrapTabs` | false |
| `workbench.iconTheme` | Seti |
| `workbench.panel.defaultLocation` | bottom |
| `workbench.panel.opensMaximized` | preserve |
| `workbench.sideBar.location` | left |
| `workbench.statusBar.visible` | true |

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
| `debug.allowBreakpointsEverywhere` | false |
| `debug.autoExpandLazyVariables` | auto |
| `debug.breakpointsView.presentation` | list |
| `debug.closeReadonlyTabsOnEnd` | false |
| `debug.console.acceptSuggestionOnEnter` | off |
| `debug.console.filters` | {} |
| `debug.console.historySuggestions` | true |
| `debug.disassemblyView.closeOnEnd` | true |
| `debug.disassemblyView.showSourceCode` | true |
| `debug.hideSlowPreLaunchWarning` | false |
| `debug.inlineValues` | auto |
| `debug.showInlineBreakpointCandidates` | true |
| `debug.showSubSessionsInToolBar` | false |
| `debug.terminal.clearBeforeReusing` | false |

### editor

| Setting | Default |
|---|---|
| `editor.accessibilityPageSize` | 500 |
| `editor.allowVariableFonts` | true |
| `editor.allowVariableFontsInAccessibilityMode` | false |
| `editor.allowVariableLineHeights` | true |
| `editor.autoClosingComments` | languageDefined |
| `editor.autoIndentOnPaste` | false |
| `editor.autoIndentOnPasteWithinString` | true |
| `editor.codeActionWidget.includeNearbyQuickFixes` | true |
| `editor.codeActionWidget.showHeaders` | true |
| `editor.codeActions.triggerOnFocusChange` | false |
| `editor.codeLens` | true |
| `editor.codeLensFontFamily` | "" |
| `editor.codeLensFontSize` | 0 |
| `editor.colorDecorators` | true |
| `editor.colorDecoratorsActivatedOn` | clickAndHover |
| `editor.colorDecoratorsLimit` | 500 |
| `editor.copyWithSyntaxHighlighting` | true |
| `editor.cursorShape` | square |
| `editor.cursorSmoothCaretAnimation` | off |
| `editor.defaultColorDecorators` | auto |
| `editor.definitionLinkOpensInPeek` | false |
| `editor.doubleClickSelectsBlock` | true |
| `editor.dropIntoEditor.enabled` | true |
| `editor.dropIntoEditor.preferences` | [] |
| `editor.dropIntoEditor.showDropSelector` | afterDrop |
| `editor.find.addExtraSpaceOnTop` | true |
| `editor.find.globalFindClipboard` | false |
| `editor.find.history` | workspace |
| `editor.find.replaceHistory` | workspace |
| `editor.foldingImportsByDefault` | false |
| `editor.foldingStrategy` | auto |
| `editor.fontLigatures` | EditorFontLigatures.OFF |
| `editor.fontVariations` | EditorFontVariations.OFF |
| `editor.fontWeight` | normal |
| `editor.fullwidthCharacterWidth` | font |
| `editor.gotoLocation.alternativeDeclarationCommand` | editor.action.goToReferences |
| `editor.gotoLocation.alternativeDefinitionCommand` | editor.action.goToReferences |
| `editor.gotoLocation.alternativeImplementationCommand` | "" |
| `editor.gotoLocation.alternativeReferenceCommand` | "" |
| `editor.gotoLocation.alternativeTypeDefinitionCommand` | editor.action.goToReferences |
| `editor.guides.bracketPairs` | false |
| `editor.guides.bracketPairsHorizontal` | active |
| `editor.guides.highlightActiveBracketPair` | true |
| `editor.hover.showLongLineWarning` | true |
| `editor.inertialScroll` | false |
| `editor.inlayHints.enabled` | on |
| `editor.inlayHints.fontFamily` | "" |
| `editor.inlayHints.fontSize` | 0 |
| `editor.inlayHints.maximumLength` | 43 |
| `editor.inlayHints.padding` | false |
| `editor.inlineCompletionsAccessibilityVerbose` | false |
| `editor.language.brackets` | null |
| `editor.language.colorizedBracketPairs` | null |
| `editor.largeFileOptimizations` | true |
| `editor.letterSpacing` | 0 on macOS, else 0 |
| `editor.linkedEditing` | false |
| `editor.links` | true |
| `editor.maxTokenizationLineLength` | 20_000 |
| `editor.minimap.markSectionHeaderRegex` | see source |
| `editor.minimap.renderCharacters` | true |
| `editor.minimap.sectionHeaderFontSize` | 9 |
| `editor.minimap.sectionHeaderLetterSpacing` | 1 |
| `editor.minimap.showMarkSectionHeaders` | true |
| `editor.minimap.showRegionSectionHeaders` | true |
| `editor.mouseMiddleClickAction` | default |
| `editor.multiCursorMergeOverlapping` | true |
| `editor.occurrencesHighlightFromAllProviders` | false |
| `editor.pasteAs.enabled` | true |
| `editor.pasteAs.preferences` | [] |
| `editor.pasteAs.showPasteSelector` | afterPaste |
| `editor.peekWidgetDefaultFocus` | tree |
| `editor.rename.enablePreview` | true |
| `editor.renameOnType` | false |
| `editor.roundedSelection` | true |
| `editor.screenReaderAnnounceInlineSuggestion` | true |
| `editor.scrollOnMiddleClick` | false |
| `editor.selectedTextMatchMode` | findOptions |
| `editor.selectionClipboard` | true |
| `editor.selectionHighlightMultiline` | false |
| `editor.showDeprecated` | true |
| `editor.showUnused` | true |
| `editor.smoothScrolling` | false |
| `editor.snippets.codeActions.enabled` | true |
| `editor.stablePeek` | false |
| `editor.suggest.filterGraceful` | true |
| `editor.suggest.filteredTypes` |  |
| `editor.suggest.insertMode` | insert |
| `editor.suggest.localityBonus` | false |
| `editor.suggest.matchOnWordStartOnly` | true |
| `editor.suggest.preview` | false |
| `editor.suggest.shareSuggestSelections` | false |
| `editor.suggest.showCustomcolors` | true |
| `editor.suggest.showIssues` | true |
| `editor.suggest.showUsers` | true |
| `editor.suggest.snippetsPreventQuickSuggestions` | false |
| `editor.suggestFontSize` | 0 |
| `editor.suggestLineHeight` | 0 |
| `editor.suggestSelection` | first |
| `editor.tabFocusMode` | false |
| `editor.unusualLineTerminators` | prompt |
| `editor.wordSegmenterLocales` | defaults |
| `editor.wordWrapIndicator` | false |
| `editor.wrappingStrategy` | simple |

### explorer

| Setting | Default |
|---|---|
| `explorer.autoOpenDroppedFile` | true |
| `explorer.compactFolders` | true |
| `explorer.expandSingleFolderWorkspaces` | true |
| `explorer.focusEditorOnSingleClick` | false |
| `explorer.openEditors.minVisible` | 0 |
| `explorer.openEditors.sortOrder` | editorOrder |
| `explorer.openEditors.visible` | 9 |

### files

| Setting | Default |
|---|---|
| `files.autoGuessEncoding` | false |
| `files.candidateGuessEncodings` | [] |
| `files.participants.timeout` | 60000 |
| `files.simpleDialog.enable` | false |
| `files.simpleDialog.selectInitialPath` | auto |
| `files.watcherInclude` | [] |

### git

| Setting | Default |
|---|---|
| `git.addAICoAuthor` | off |
| `git.autoRepositoryDetection` | true |
| `git.blame.editorDecoration.disableHover` | false |
| `git.blame.editorDecoration.enabled` | false |
| `git.blame.editorDecoration.template` | see source |
| `git.blame.ignoreWhitespace` | false |
| `git.blame.statusBarItem.enabled` | true |
| `git.blame.statusBarItem.template` | ${authorName} (${authorDateAgo}) |
| `git.branchRandomName.dictionary` | ["adjectives", "animals"] |
| `git.branchRandomName.enable` | false |
| `git.closeDiffOnOperation` | false |
| `git.commandsToLog` | [] |
| `git.commitShortHashLength` | 7 |
| `git.confirmCommittedDelete` | true |
| `git.defaultCloneDirectory` | null |
| `git.detectSubmodules` | true |
| `git.detectSubmodulesLimit` | 10 |
| `git.detectWorktrees` | false |
| `git.detectWorktreesLimit` | 50 |
| `git.diagnosticsCommitHook.enabled` | false |
| `git.diagnosticsCommitHook.sources` | {"*": "error"} |
| `git.githubAuthentication` | null |
| `git.ignoreLegacyWarning` | false |
| `git.ignoreLimitWarning` | false |
| `git.ignoreMissingGitWarning` | false |
| `git.ignoreRebaseWarning` | false |
| `git.ignoreWindowsGit27Warning` | false |
| `git.ignoredRepositories` | [] |
| `git.mergeEditor` | false |
| `git.openAfterClone` | prompt |
| `git.openRepositoryInParentFolders` | prompt |
| `git.optimisticUpdate` | true |
| `git.promptToSaveFilesBeforeStash` | always |
| `git.rememberPostCommitCommand` | false |
| `git.repositoryScanIgnoredFolders` | ["node_modules"] |
| `git.repositoryScanMaxDepth` | 1 |
| `git.scanRepositories` | [] |
| `git.showActionButton` | an object |
| `git.showProgress` | true |
| `git.showReferenceDetails` | true |
| `git.supportCancellation` | false |
| `git.terminalAuthentication` | true |
| `git.terminalGitEditor` | false |
| `git.timeline.date` | committed |
| `git.timeline.showAuthor` | true |
| `git.timeline.showUncommitted` | false |
| `git.useCommitInputAsStashMessage` | false |
| `git.useEditorAsCommitInput` | true |
| `git.useIntegratedAskPass` | true |
| `git.verboseCommit` | false |
| `git.worktreeIncludeFiles` | [] |
| `git.worktreeSymlinkFolders` | [] |

### problems

| Setting | Default |
|---|---|
| `problems.defaultViewMode` | tree |

### scm

| Setting | Default |
|---|---|
| `scm.alwaysShowActions` | false |
| `scm.alwaysShowRepositories` | false |
| `scm.autoReveal` | true |
| `scm.compactFolders` | true |
| `scm.defaultViewMode` | list |
| `scm.diffDecorationsGutterAction` | diff |
| `scm.diffDecorationsGutterPattern` | {'added': false, 'modified': true} |
| `scm.graph.badges` | filter |
| `scm.graph.pageOnScroll` | true |
| `scm.graph.pageSize` | 50 |
| `scm.graph.showIncomingChanges` | true |
| `scm.graph.showOutgoingChanges` | true |
| `scm.inputFontFamily` | default |
| `scm.providerCountBadge` | hidden |
| `scm.repositories.explorer` | false |
| `scm.repositories.selectionMode` | multiple |
| `scm.repositories.sortOrder` | discovery time |
| `scm.repositories.visible` | 10 |
| `scm.showActionButton` | true |
| `scm.showInputActionButton` | true |
| `scm.structuralDiff.enabled` | false |
| `scm.workingSets.default` | current |
| `scm.workingSets.enabled` | false |

### search

| Setting | Default |
|---|---|
| `search.actionsPosition` | right |
| `search.decorations.badges` | true |
| `search.decorations.colors` | true |
| `search.defaultViewMode` | ViewMode.List |
| `search.experimental.closedNotebookRichContentResults` | false |
| `search.followSymlinks` | true |
| `search.globalFindClipboard` | false |
| `search.mode` | view |
| `search.quickOpen.includeSymbols` | false |
| `search.ripgrep.maxThreads` | 0 |
| `search.searchEditor.defaultNumberOfContextLines` | 1 |
| `search.searchEditor.doubleClickBehaviour` | goToLocation |
| `search.searchEditor.focusResultsOnSearch` | false |
| `search.searchEditor.reusePriorSearchConfiguration` | false |
| `search.searchEditor.singleClickBehaviour` | default |
| `search.searchView.keywordSuggestions` | false |
| `search.searchView.semanticSearchBehavior` | SemanticSearchBehavior.Manual |
| `search.seedOnFocus` | false |
| `search.useReplacePreview` | true |

### window

| Setting | Default |
|---|---|
| `window.autoDetectColorScheme` | false |
| `window.autoDetectHighContrast` | true |
| `window.border` | default |
| `window.clickThroughInactive` | true |
| `window.closeWhenEmpty` | false |
| `window.commandCenter` | true |
| `window.confirmBeforeClose` | see source |
| `window.confirmSaveUntitledWorkspace` | true |
| `window.controlsStyle` | native |
| `window.customMenuBarAltFocus` | true |
| `window.customTitleBarVisibility` | auto |
| `window.density.editorTabHeight` | default |
| `window.density.layout` | ModernUIDensity.Default |
| `window.doubleClickIconToClose` | false |
| `window.nativeFullScreen` | true |
| `window.newWindowDimensions` | default |
| `window.restoreFullscreen` | false |
| `window.systemColorTheme` | default |

### workbench

| Setting | Default |
|---|---|
| `workbench.accounts.showAvatar` | true |
| `workbench.activityBar.autoHide` | false |
| `workbench.activityBar.compact` | false |
| `workbench.activityBar.iconClickBehavior` | toggle |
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
| `workbench.commandPalette.history` | 50 |
| `workbench.commandPalette.preserveInput` | false |
| `workbench.commandPalette.showAskInChat` | true |
| `workbench.diffEditorAssociations` |  |
| `workbench.editor.alwaysShowEditorActions` | false |
| `workbench.editor.autoLockGroups` | defaultAutoLockGroupConfiguration |
| `workbench.editor.defaultBinaryEditor` | "" |
| `workbench.editor.dragToOpenWindow` | true |
| `workbench.editor.editorActionsLocation` | default |
| `workbench.editor.empty.hint` | text |
| `workbench.editor.experimental.emptyEditorHintActions` | true |
| `workbench.editor.experimental.emptyEditorHintOpenInMarkdownEditor` | false |
| `workbench.editor.hiddenEditorTypes` | [] |
| `workbench.editor.historyBasedLanguageDetection` | true |
| `workbench.editor.languageDetection` | true |
| `workbench.editor.languageDetectionHints` | an object |
| `workbench.editor.markdownDefaultEditorInAgentsWindow` | auto |
| `workbench.editor.mouseBackForwardToNavigate` | true |
| `workbench.editor.navigationScope` | default |
| `workbench.editor.newTabButton` | false |
| `workbench.editor.newWindowDimensions` | default |
| `workbench.editor.openLinksInModalOnMiddleClick` | false |
| `workbench.editor.preferHistoryBasedLanguageDetection` | false |
| `workbench.editor.splitInGroupLayout` | horizontal |
| `workbench.editor.splitOnDragAndDrop` | true |
| `workbench.editor.swipeToNavigate` | false |
| `workbench.editor.tabActionReserveSpace` | true |
| `workbench.editor.useModal` | some |
| `workbench.editorAssociations` |  |
| `workbench.editorLargeFileConfirmation` | see source |
| `workbench.enableExperiments` | true |
| `workbench.experimental.cloudChanges.autoStore` | off |
| `workbench.experimental.cloudChanges.partialMatches.enabled` | false |
| `workbench.experimental.modernUI` | true |
| `workbench.experimental.modernUIEditorTabStyle` | ModernUIEditorTabStyle.Connected |
| `workbench.experimental.modernUIUppercaseViewHeaders` | false |
| `workbench.experimental.share.enabled` | false |
| `workbench.externalBrowser` |  |
| `workbench.externalUriOpeners` |  |
| `workbench.fontAliasing` | default |
| `workbench.hover.delay` | isMacintosh ? 1500: 500 |
| `workbench.hover.reducedDelay` | 500 |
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
| `workbench.modernUIFrostedGlass` | true |
| `workbench.modernUIFrostedGlassOpacity` | see source |
| `workbench.navigationControl.enabled` | true |
| `workbench.notifications.position` | NotificationsPosition.BOTTOM_RIGHT |
| `workbench.notifications.showInTitleBar` | true |
| `workbench.panel.output` |  |
| `workbench.panel.showLabels` | true |
| `workbench.preferredDarkColorTheme` | see source |
| `workbench.preferredHighContrastColorTheme` | see source |
| `workbench.preferredHighContrastLightColorTheme` | see source |
| `workbench.preferredLightColorTheme` | see source |
| `workbench.productIconTheme` | see source |
| `workbench.quickOpen.closeOnFocusLost` | true |
| `workbench.quickOpen.preserveInput` | false |
| `workbench.reduceMotion` | auto |
| `workbench.reduceTransparency` | off |
| `workbench.remoteIndicator.showExtensionRecommendations` | true |
| `workbench.sash.autoHideGrippers` | true |
| `workbench.sash.autoHideGrippersDelay` | 2000 |
| `workbench.sash.hoverDelay` | 300 |
| `workbench.sash.size` | isIOS ? 20: 4 |
| `workbench.secondarySideBar.defaultVisibility` | visibleInWorkspace |
| `workbench.secondarySideBar.forceMaximized` | false |
| `workbench.secondarySideBar.showLabels` | true |
| `workbench.settings.alwaysShowAdvancedSettings` | product.quality !== 'stable' |
| `workbench.settings.applyToAllProfiles` | [] |
| `workbench.settings.editor` | ui |
| `workbench.settings.enableNaturalLanguageSearch` | true |
| `workbench.settings.openDefaultKeybindings` | false |
| `workbench.settings.openDefaultSettings` | false |
| `workbench.settings.settingsSearchTocBehavior` | filter |
| `workbench.settings.showAISearchToggle` | true |
| `workbench.settings.useSplitJSON` | false |
| `workbench.shadows` | true |
| `workbench.sizeCustomizations` | {} |
| `workbench.startupEditor` | welcomePage |
| `workbench.tips.enabled` | true |
| `workbench.tree.autoCollapseCheckedFolders` | false |
| `workbench.tree.collapseRecursive` | false |
| `workbench.tree.enableStickyScroll` | true |
| `workbench.tree.expandMode` | singleClick |
| `workbench.tree.renderIndentGuides` | onHover |
| `workbench.tree.stickyScrollMaxItemCount` | 7 |
| `workbench.trustedDomains.promptInTrustedWorkspace` | false |
| `workbench.view.alwaysShowHeaderActions` | false |
| `workbench.view.showQuietly` |  |
| `workbench.welcomePage.experimentalOnboarding` | true |
| `workbench.welcomePage.preferReducedMotion` | false |
| `workbench.welcomePage.walkthroughs.openOnInstall` | true |
