# Compatibility matrix

**Generated from `docs/compat/features.json`. Do not edit the tables by hand:** change the JSON and regenerate with the script below, run from the repository root.

Progress is computed **per area** as the number of features with status `TESTED` or `VERIFIED` divided by the number of features in that area's inventory. `IMPLEMENTED` and `PARTIAL` do not count. There is deliberately no blended total. The percentages measure this inventory, not all of VS Code.

Statuses: NOT STARTED, RESEARCHED, IN PROGRESS, IMPLEMENTED, TESTED, VERIFIED, PARTIAL, BLOCKED. Priorities: P0 (needed for a usable editor) to P3 (later).

<details><summary>Regeneration script</summary>

```sh
python3 - <<'PY'
import json
F=json.load(open("docs/compat/features.json"))
A=list(dict.fromkeys(f["area"] for f in F))
o=["| Area | Features | TESTED or VERIFIED | Progress |","|---|---|---|---|"]
for a in A:
    x=[f for f in F if f["area"]==a]; d=sum(f["status"] in("TESTED","VERIFIED") for f in x)
    o.append(f"| {a} | {len(x)} | {d} | {100*d//len(x)}% |")
for a in A:
    o+=["",f"## {a}","","| id | P | Status | Description | Limitations |","|---|---|---|---|---|"]
    o+=[f'| `{f["id"]}` | {f["priority"]} | {f["status"]} | {f["description"]} | {"; ".join(f["limitations"])} |' for f in F if f["area"]==a]
p="docs/COMPATIBILITY-MATRIX.md"
m="<!-- "+"generated -->"
head=open(p).read().split(m)[0]
open(p,"w").write(head+m+"\n\n"+"\n".join(o)+"\n")
PY
```

</details>

<!-- generated -->

| Area | Features | TESTED or VERIFIED | Progress |
|---|---|---|---|
| core | 61 | 58 | 95% |
| ui | 27 | 23 | 85% |
| workbench | 117 | 108 | 92% |
| extensions | 9 | 0 | 0% |
| platform | 12 | 3 | 25% |
| performance | 11 | 11 | 100% |
| editor | 21 | 20 | 95% |
| scm | 4 | 4 | 100% |
| lsp | 1 | 1 | 100% |
| debug | 2 | 2 | 100% |
| accessibility | 1 | 1 | 100% |
| terminal | 1 | 1 | 100% |

## core

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `core.buffer.piece-table` | P0 | TESTED | Piece tree storage with line index |  |
| `core.buffer.load-eol` | P0 | TESTED | EOL detection and normalisation on load | Mixed endings are kept as they are; VS Code makes them uniform on load |
| `core.buffer.bom` | P1 | TESTED | Preserve UTF-8 BOM |  |
| `core.buffer.snapshot` | P1 | TESTED | Immutable snapshots for save and background work |  |
| `core.buffer.utf16` | P0 | TESTED | UTF-16 position conversion for LSP and APIs |  |
| `core.buffer.validate-position` | P0 | TESTED | Position and range validation, surrogate safety |  |
| `core.document.edits` | P0 | TESTED | Atomic multi-range edits with inverse edits |  |
| `core.document.eol-change` | P2 | TESTED | Change EOL sequence, undoable |  |
| `core.document.indent-guess` | P1 | TESTED | Detect tabs or spaces and tab size | Reads no more than the first megabyte |
| `core.document.encodings` | P2 | TESTED | Open and save non-UTF-8 encodings | Checked against Python's codecs, not against the library upstream uses, which may differ in a few rare characters; Big5-HKSCS's four letters made of two code points can't be read; A character the encoding doesn't have stops the save; upstream writes a question mark |
| `core.document.large-file` | P2 | TESTED | Large file mode limits expensive features | 100 MB measured; 1 GB not tried |
| `core.cursor.move-char` | P0 | TESTED | Character movement with surrogate and grapheme safety |  |
| `core.cursor.move-vertical` | P0 | TESTED | Up and down keep the visible column |  |
| `core.cursor.home-end` | P0 | TESTED | Smart Home, End, document start and end |  |
| `core.cursor.page` | P1 | TESTED | Page up and down |  |
| `core.cursor.word-move` | P0 | TESTED | Word left and right with word separators |  |
| `core.cursor.word-part` | P3 | TESTED | camelCase and snake_case part movement |  |
| `core.cursor.word-delete` | P0 | TESTED | Delete word left and right |  |
| `core.cursor.mouse` | P0 | TESTED | Click, drag, double and triple click selection |  |
| `core.cursor.undo-cursor` | P2 | TESTED | Cursor undo and redo | The view follows the cursor rather than going back to its own old place |
| `core.selection.basic` | P0 | TESTED | Directed selections, select all, collapse |  |
| `core.selection.line` | P1 | TESTED | Expand line selection |  |
| `core.selection.smart-expand` | P2 | TESTED | Expand and shrink selection by syntax | Language servers aren't asked for their ranges; Brackets in strings count, and none further than 100,000 bytes away |
| `core.selection.column` | P2 | TESTED | Column (box) selection | No command to switch editor.columnSelection |
| `core.selection.multi-cursor` | P0 | TESTED | Multiple cursors with overlap merging |  |
| `core.selection.add-above-below` | P1 | TESTED | Add cursor above and below |  |
| `core.selection.add-next-match` | P0 | TESTED | Cmd+D add next occurrence and skip |  |
| `core.selection.all-matches` | P1 | TESTED | Select all occurrences |  |
| `core.selection.line-ends` | P2 | TESTED | Cursors at ends of selected lines |  |
| `core.edit.typing` | P0 | TESTED | Type and replace selection at all cursors |  |
| `core.edit.backspace-delete` | P0 | TESTED | Backspace and Delete, indent-aware |  |
| `core.edit.enter-indent` | P0 | TESTED | Enter keeps indentation |  |
| `core.edit.auto-indent-rules` | P2 | TESTED | Language indent and onEnter rules | Rules of the languages CodeRed knows by itself; an extension's language-configuration.json isn't read; Brackets inside strings and comments count, which upstream leaves out; Only Enter, opening a line and typing follow them: moved and pasted lines keep their indentation, and there's no Reindent Lines; A language inside another, such as script in HTML, goes by the file's rules; Lines over 20,000 bytes keep their indentation |
| `core.edit.auto-close` | P1 | TESTED | Auto close brackets and quotes, over-type, pair delete |  |
| `core.edit.surround` | P2 | TESTED | Surround selection | The same pairs for every language |
| `core.edit.tab-indent` | P0 | TESTED | Tab, indent and outdent |  |
| `core.edit.auto-whitespace-trim` | P2 | TESTED | Remove unused auto indentation | On the next Enter only, not on an edit elsewhere |
| `core.edit.clipboard` | P0 | VERIFIED | Cut, copy, paste, empty-selection line copy, multi-cursor paste |  |
| `core.edit.move-lines` | P1 | TESTED | Move lines up and down |  |
| `core.edit.copy-lines` | P1 | TESTED | Copy lines and duplicate selection |  |
| `core.edit.delete-insert-lines` | P1 | TESTED | Delete line, insert line above and below |  |
| `core.edit.join-sort-case` | P3 | TESTED | Join, sort, unique, transpose, case transforms | Letters beyond the Latin, digits and marks sort by code point rather than by the system's collation |
| `core.edit.comment` | P1 | TESTED | Toggle line and block comments |  |
| `core.edit.ime` | P1 | PARTIAL | IME composition | Tested with made-up composition events; not tried with a real input method |
| `core.undo.basic` | P0 | VERIFIED | Undo and redo restoring text and selections |  |
| `core.undo.grouping` | P0 | VERIFIED | Typing and delete coalescence rules |  |
| `core.undo.dirty-version` | P0 | TESTED | Clean state restored by undo to saved version |  |
| `core.undo.multi-file` | P3 | NOT STARTED | Workspace-wide undo element |  |
| `core.search.find` | P0 | TESTED | Literal find with case option, next and previous, wrap |  |
| `core.search.whole-word` | P1 | TESTED | Whole word matching |  |
| `core.search.regex` | P1 | TESTED | Regular expression and multiline find | \w and \b take in letters beyond ASCII, where JavaScript's don't; [^] isn't known; A place where an expression takes too many steps is passed over |
| `core.search.replace` | P0 | TESTED | Replace and replace all as one undo step |  |
| `core.search.replace-patterns` | P2 | TESTED | Capture groups, case modifiers, preserve case |  |
| `core.search.in-selection` | P2 | TESTED | Find in selection |  |
| `core.syntax.highlight` | P0 | TESTED | Incremental syntax highlighting | Built-in languages use VS Code's TextMate grammars (Blood, Kotlin and TOML stay on built-in lexers because upstream has no grammar for them); the first frame paints with the fast lexer and the grammar warms between frames |
| `core.syntax.textmate` | P3 | PARTIAL | TextMate grammar compatibility | JSON grammars only, not .tmLanguage plists; Conditionals in expressions are refused, and recursive groups are unrolled three deep; An injection that is itself a begin/end rule is searched for its patterns only; embeddedLanguages is used for the comment mark only; tokenTypes, balancedBracketScopes and unbalancedBracketScopes are not read |
| `core.syntax.semantic-tokens` | P3 | TESTED | Semantic highlighting | No bold, italics or underlines from a rule; Not in the minimap, peeks or the old side of a comparison; The whole file is asked for each time, not what changed; Token types that extensions add have no colours of their own |
| `core.syntax.brackets` | P1 | TESTED | Bracket matching and jump |  |
| `core.syntax.bracket-colors` | P3 | TESTED | Bracket pair colorisation | Only round, square and curly brackets, whatever a language's configuration says; A bracket that's never closed turns red once the end of what holds it is in view; After a far jump, depths start from nought until the lexer has caught up; No guides between brackets |
| `core.syntax.language-detect` | P1 | TESTED | Language from file name and first line | An untitled file's language isn't guessed as it's typed; The language can't be picked from a list |
| `core.syntax.folding` | P2 | TESTED | Code folding | By indentation and region comments; none from language servers, no manual ranges, no Markdown headings; Splits of one file fold together, and folds are not kept across restarts |

## ui

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `ui.view.virtualized` | P0 | TESTED | Render only visible lines |  |
| `ui.view.cursor-render` | P0 | VERIFIED | Caret and selection painting |  |
| `ui.view.line-numbers` | P0 | TESTED | Absolute, relative, interval or hidden line numbers and configurable gutter width |  |
| `ui.view.scrollbars` | P1 | TESTED | Scrollbars, smooth and horizontal scrolling | `editor.smoothScrolling` isn't read; The bar along the bottom knows only the lines seen so far; No marks for matches or problems beside the text; `auto` and `visible` look the same |
| `ui.view.word-wrap` | P1 | TESTED | Word wrap | Not in files over 20 MB or 300,000 lines, as upstream; No wordWrapBreakBeforeCharacters or wordWrapBreakAfterCharacters settings |
| `ui.view.current-line` | P2 | TESTED | Current line highlight |  |
| `ui.view.whitespace` | P3 | TESTED | Render whitespace and control characters | Characters that turn the direction of text are marked with a red line, not by their code; Not marked in the old side of a comparison or in a peek |
| `ui.view.indent-guides` | P2 | TESTED | Indent guides | No guides for bracket pairs; a block that starts over 1,000 lines out of view isn't highlighted |
| `ui.view.rulers` | P3 | TESTED | Rulers |  |
| `ui.view.minimap` | P2 | TESTED | Minimap | Words are bars, not tiny letters: `editor.minimap.renderCharacters` is reported as unused; No section headers from MARK comments or regions; Not shown in comparisons; Toggle Minimap lasts until the app closes and isn't written to settings |
| `ui.view.overview-ruler` | P3 | TESTED | Overview ruler | No marks for text that's the same as what's selected; None in a comparison |
| `ui.view.sticky-scroll` | P3 | TESTED | Sticky scroll | No fold arrows, right-click menu or keyboard focus on the kept lines; A server's folding ranges aren't asked for: `foldingProviderModel` goes by indentation; Shift doesn't preview the block's last line; Toggle Editor Sticky Scroll lasts until the app closes and isn't written to settings |
| `ui.view.decorations` | P1 | TESTED | Range decorations tracked through edits | Matches, brackets, same text, problems, idle and old code, changes and debugging; none from extensions; The same text as what's selected is marked by CodeRed itself and not by the language server |
| `ui.view.selection-highlight` | P2 | TESTED | Highlight occurrences of selection | Either case only for plain Latin letters; The word at the cursor goes by its text, not by the language server |
| `ui.view.unicode-width` | P1 | TESTED | Tabs, wide characters, emoji widths |  |
| `ui.view.ligatures-fonts` | P2 | PARTIAL | Font family, size, ligatures | Font family can be set; ligatures aren't controlled |
| `ui.view.zoom` | P2 | TESTED | Zoom | Reset Zoom has the number pad's key, as upstream, which the window can't tell apart yet: use the menu or the palette |
| `ui.view.themes` | P1 | TESTED | Light and dark colour themes | About 110 of upstream's colour names; the others are read and not used; What a theme leaves out falls back to CodeRed's own colours, not to upstream's defaults; Two built-in themes, and no picker for the installed ones |
| `ui.view.theme-import` | P3 | PARTIAL | Load VS Code theme JSON | JSON files under 1 MB; no .tmTheme files and no old top-level `settings` list; tokenColors and editor.tokenColorCustomizations apply to real scopes only in files coloured by an extension's grammar; built-in lexers have eight kinds of colour; Rules' background and font family or size aren't drawn; the minimap has the eight kinds of colour; Semantic token rules colour only, without their font styles; Bold and italic need faces: the system's or the chosen family's by PostScript name. The system font has no bold italic, Linux and Windows have no italic without a chosen family, and only macOS was looked at |
| `ui.view.high-dpi` | P0 | VERIFIED | Sharp text on high-DPI displays |  |
| `ui.view.accessibility` | P2 | PARTIAL | Screen reader support | macOS only; names, roles, focus, text, selection and presses were read back through the system's accessibility interface, not yet listened to with VoiceOver; The text comes 20 lines at a time; Pointing at things with VoiceOver finds the picture, not the control under it |
| `ui.view.rtl` | P3 | PARTIAL | Right-to-left and bidi text | Joined scripts are shaped, but lines always run left to right |
| `ui.window.follow-system` | P2 | TESTED | Colour themes that follow the system's dark, light and high contrast, native widget colours and reduced motion | A change of the system's settings is noticed on focus or within 30 seconds |
| `ui.window.lifecycle` | P2 | TESTED | Where new windows open, full screen restored, confirming before closing, closing empty windows, discarding untitled workspaces and the first click on an inactive window | Where a window is can only be read on the Mac; The questions have no do-not-ask-again boxes |
| `ui.window.command-center` | P2 | TESTED | The command center in the title bar, and Alt giving the painted menu bar the keyboard | No back and forward arrows and no hover on the command center |
| `ui.window.sashes-shadows` | P2 | TESTED | The size and hover delay of draggable lines, part shadows, and lower editor tabs | No shadow under tabs |
| `ui.window.quiet-errors` | P2 | TESTED | Do not disturb still shows error messages | A message is an error or it isn't; there are no warnings apart |

## workbench

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `workbench.find.widget` | P0 | TESTED | Find and replace widget |  |
| `workbench.tabs.basic` | P0 | VERIFIED | Editor tabs with dirty marks, close, reorder |  |
| `workbench.tabs.preview` | P2 | TESTED | Preview tabs | A preview's name is dimmer, not in italics |
| `workbench.tabs.pinned-and-layout` | P1 | TESTED | Pinned editors (pin, unpin, preventPinnedEditorClose, pinnedTabSizing, pinnedTabsOnSeparateRow, tabActionUnpinVisibility) and workbench.editor tabSizing, tabSizingFixedMinWidth, tabSizingFixedMaxWidth, wrapTabs, showTabIndex, highlightModifiedTabs, titleScrollbarSizing, titleScrollbarVisibility, scrollToSwitchTabs | Pinned tabs cannot be dragged, as no tab can; The tab scroll bar is the tabs' only; breadcrumbs have none, and 'auto' does not fade; workbench.editor.tabActionReserveSpace is not implemented: upstream uses it only for its experimental Modern UI tabs |
| `workbench.tabs.labels` | P1 | TESTED | workbench.editor labelFormat, untitled.labelFormat, decorations.badges and decorations.colors | Decorations come from Git and problems only; Untitled editors are named by their first line in tabs and the window title only |
| `workbench.editors.opening-and-groups` | P1 | TESTED | workbench.editor focusRecentEditorAfterClose, revealIfOpen, openSideBySideDirection, closeEmptyGroups, splitSizing, doubleClickTabToToggleEditorGroupSizes, autoExpandMinimizedGroups, restoreViewState, sharedViewState, restoreEditors, centeredLayoutAutoResize and centeredLayoutFixedWidth | View state of closed editors is the main cursor and scroll position, kept until CodeRed quits; The centred column cannot be resized by dragging; splitOnDragAndDrop, mouseBackForwardToNavigate and navigationScope are not implemented: tabs cannot be dragged and there is no navigation history |
| `workbench.tabs.split` | P2 | TESTED | Editor groups and splits | Sixteen groups at most; Tabs can't be dragged into another group or to an edge; commands and keys move them; No locked groups, no command to maximize (only double click, by doubleClickTabToToggleEditorGroupSizes), and no second editor inside a group; After a restart each tab keeps its place, but editors of the same file start with one cursor |
| `workbench.tabs.breadcrumbs` | P3 | TESTED | Breadcrumbs above the editor: folders, file and symbols with sibling pickers | Symbol crumbs require a language server providing document symbols; The editor type dropdown covers CodeRed's built-in text, notebook and diff editors only; there are no extension-provided custom editors, Set Default choices or open-to-side actions; Copy Breadcrumbs Path is in the command palette only, not an editor title context menu |
| `workbench.explorer.tree` | P0 | TESTED | File explorer tree | Folders with one folder in them aren't drawn as one row; No typing to find a row; Ignored files are worked out from .gitignore files, not asked of Git |
| `workbench.explorer.ops` | P1 | TESTED | Create, rename, delete, move files | Pasting to and from Finder and other programs is written but hasn't been tried by hand; What was replaced can't be brought back by undo, as upstream; Merging folders is offered when moving, not when copying; Windows Reveal supports drive paths only and needs native UI testing; On Windows only fixed drives have a Recycle Bin; elsewhere deleting is refused |
| `workbench.explorer.decorations` | P3 | TESTED | Git and problem badges | Not on tabs, only in the explorer |
| `workbench.layout.sidebar-panel` | P1 | TESTED | Side bar, activity bar, panel layout | No secondary side bar, and the panel is always centre aligned; Views can't be dragged between the side bar and the panel; Commands that move the side bar or hide the status bar are remembered with the session instead of written to the settings |
| `workbench.layout.statusbar` | P1 | TESTED | Status bar with position, EOL, encoding, language |  |
| `workbench.layout.zen-fullscreen` | P3 | TESTED | Zen mode and full screen | Full screen itself was only asked for in tests, not seen in a window |
| `workbench.palette.commands` | P0 | TESTED | Command palette |  |
| `workbench.palette.quick-open` | P0 | TESTED | Fuzzy quick open of files | Stops at a million files; Upper and lower case of accented letters are told apart when their UTF-8 differs in length, and names that take apart accents, as some Mac programs write them, aren't found by whole letters; No symbols among the files (search.quickOpen.includeSymbols), no headings between those opened before and the rest, and no opening to the side |
| `workbench.palette.goto-line` | P1 | TESTED | Go to line |  |
| `workbench.palette.goto-symbol` | P2 | TESTED | Go to symbol | Only from language servers; The text doesn't follow while going through the list |
| `workbench.command.registry` | P0 | TESTED | Command registry |  |
| `workbench.command.keybindings` | P0 | VERIFIED | Keybinding resolution and chords |  |
| `workbench.command.user-keybindings` | P2 | TESTED | User keybindings.json with removals | Bindings for commands CodeRed doesn't have are ignored; Shifted symbols typed without Cmd, Option or Control go by the US keyboard layout |
| `workbench.command.context-keys` | P1 | TESTED | When-clause context keys | Names for features CodeRed doesn't have are never set; of the notebook's, only the focus and cell type ones; config. knows the defaults of 44 common settings; for the rest, only what's written in a settings file; 'in' doesn't see the names in a setting's defaults, such as those of files.exclude |
| `workbench.command.menus` | P1 | TESTED | Menu bar and context menus | No menus from settings or extensions; Off the Mac, pressing Alt alone doesn't go to the menu bar; Alt with a menu's letter and Alt+F10 do |
| `workbench.config.layers` | P1 | PARTIAL | Default, user, workspace, folder settings | User, workspace, folder and language layers with a subset of settings |
| `workbench.config.profiles` | P2 | TESTED | Profiles: switch, create, copy, rename, delete, remembered by folder and bare windows, export/import .code-profile files (settings, keybindings, snippets, tasks, UI state/globalState, extension manifests), per-part toggles, Profiles editor, and restart language servers on switch | No profile icons or upstream templates; No temporary profiles, and no parts shared with the default profile; Extension IDs in .code-profile files are listed by import but not installed or run |
| `workbench.config.language-overrides` | P2 | TESTED | Per-language settings | Only the nine settings that may differ by language |
| `workbench.config.settings-ui` | P3 | NOT STARTED | Settings editor |  |
| `workbench.config.editorconfig` | P3 | NOT STARTED | EditorConfig files |  |
| `workbench.file.open-save` | P0 | VERIFIED | Open, save, save as, new untitled |  |
| `workbench.file.conflict` | P0 | TESTED | Detect on-disk changes before save |  |
| `workbench.file.atomic-save` | P0 | VERIFIED | Atomic write preserving permissions | Extended attributes and hard links are lost |
| `workbench.file.watch` | P1 | TESTED | File watching and reload | Only the open folder is watched; files elsewhere are looked at every two seconds and on focus; files.watcherInclude isn't read; On Linux a home folder or / opened as the folder isn't watched, only looked at |
| `workbench.file.hot-exit` | P1 | VERIFIED | Backup dirty buffers and restore | Undo history isn't kept; one window |
| `workbench.file.auto-save` | P2 | TESTED | Auto save | A file closed while unsaved still asks, even with onFocusChange |
| `workbench.file.save-participants` | P2 | TESTED | Trim whitespace, final newline, format on save | With formatOnSaveMode, a file that hasn't been on screen since Git's text was read isn't formatted; modificationsIfAvailable formats nothing in a file Git ignores, where upstream formats all of it |
| `workbench.workspace.folder` | P0 | TESTED | Open folder |  |
| `workbench.workspace.multi-root` | P3 | TESTED | Multi-root workspaces | Git shows one repository at a time, that of the file being edited; New terminals start in the active file's folder; upstream asks which; The workspace's folders can't be dragged into another order; change the file for that; Search patterns such as ./folder/** aren't taken as a folder's name; Folders on other computers are left out, and then the list has to be changed by hand |
| `workbench.workspace.session` | P1 | VERIFIED | Restore open editors and window state | Undo history isn't kept; one window |
| `workbench.workspace.trust` | P2 | TESTED | Workspace trust | One answer for each folder; there's no page that lists them; Files opened without a folder are trusted |
| `workbench.workspace.search` | P1 | TESTED | Search and replace across files | Files over 16 MB are left out and counted; Include patterns outside the folder, such as ../x or an absolute path, find nothing; Undoing a replacement in every file is a command of its own; Cmd+Z in an editor undoes that file only, where upstream asks which; Open files with unsaved changes are changed but not saved, where upstream saves them; No search editor and no tree view |
| `workbench.workspace.ignore` | P1 | TESTED | Respect local, parent and global gitignore files and excludes | Reads `.gitignore`, `.ignore` and `.git/info/exclude`; ripgrep's `.rgignore` is not read; Git config includes and settings beyond `core.excludesFile` are not read; a relative `core.excludesFile` falls back to the default global ignore file; Global ignore rules and parent directories are only used when `search.useGlobalIgnoreFiles` and `search.useParentIgnoreFiles` are enabled, as in upstream |
| `workbench.terminal.integrated` | P1 | TESTED | Integrated terminal: tabs and splits, find, links to files and web addresses, and its font, cursor, scrollback and profile settings | A split follows the shell's working directory when it reports it with OSC 7, else where it was started; The profile list has the system's built-in shells and those in settings, not every shell installed elsewhere; Profiles set in one folder of a multi-root workspace aren't read for that folder alone; Find looks through the last 50,000 rows, only what's in view of a full-screen program, and one terminal; No links for bare words that are searched for in the workspace, and no hint on hovering one; Line height is 1.25 times the size, not taken from the font; The find box isn't described to screen readers; Shells don't come back after a restart; Not tried on Windows |
| `workbench.tasks.run` | P2 | TESTED | Tasks: saving first, dependencies, problem matchers, input and config variables, and running on folder open | ${command:...} and command inputs are refused: no command of CodeRed gives back text; ${config:...} knows only what's written in a settings file, not a setting's default; What was said to an input is offered again only until CodeRed quits; The question before automatic tasks is a box of its own wording with a Not Now, and is asked once for a workspace; What tasks found moves with edits in the problems list too; upstream moves only the underlines; Task types from extensions are refused; Basic PowerShell and cmd quoting tested as strings; Windows shell execution not yet verified |
| `workbench.debug.dap` | P3 | PARTIAL | Debugger via DAP with multiple concurrent sessions and compound launch configurations | Standard I/O adapters only; Only the active session's call stack is shown at a time; Real adapter tested only on macOS |
| `workbench.scm.git-status` | P1 | TESTED | Git status, stage, commit | One repository per folder, and it has to begin at or below a trusted folder; No stash, amend, merge, rebase, tags or history view; Changes made by other programs show within about five seconds |
| `workbench.scm.diff-editor` | P2 | TESTED | Diff editor | Side by side only, and only for Git's changes; Whole lines are marked, not the words in them; The left side can't be selected or copied; A file and its comparison share one tab |
| `workbench.scm.gutter` | P2 | TESTED | Gutter change marks | A mark's change shows as a box over the text without revert, stage or next buttons; files over 2 MB have no marks |
| `workbench.lang.lsp-client` | P1 | TESTED | Language server client | Sends whole texts; one server per language; Changing codered.languageServers restarts affected servers; other settings changes wait for the next start |
| `workbench.lang.diagnostics` | P1 | TESTED | Diagnostics and Problems view | No filter in the list; underlines don't move while you type |
| `workbench.lang.completion` | P1 | TESTED | Completion | No documentation beside the list; without a server, words from the open file only; With editor.suggest.showInlineDetails off, detail text is hidden because there is no separate details pane; The suggestion status bar has only the Insert/Select action; no Replace alternative or Show More/Less |
| `workbench.lang.hover-signature` | P2 | TESTED | Hover and signature help | No italics, pictures or links to commands in Markdown; The text in the box can't be selected or the box resized; While a program is stopped, hovering doesn't show a variable's value; No Configure Trusted Domains: a website is asked about every time; Accepting a completion doesn't bring hints by itself |
| `workbench.lang.navigation` | P2 | TESTED | Go to definition and references | The code in a peek can be read, scrolled and gone to, but not edited there; A peek's size is fixed, and there's one at a time; In a comparison the places are listed in the panel; Editing a file while its places are listed doesn't move the others in the list |
| `workbench.lang.rename-actions` | P2 | TESTED | Rename and code actions | No preview of a rename; A fix is only offered at the cursor, not from elsewhere on the line; Undoing a refactoring takes two steps: each file's text, and the files themselves in the explorer; A server can't replace a file that's there, even when it says so; Files of a refactoring are only tried with made-up answers, not a real server |
| `workbench.lang.format` | P2 | TESTED | Format document and selection | One formatter per language, from its language server |
| `workbench.lang.snippets` | P2 | TESTED | Snippets | Folder snippets count for every file in the window; No CURRENT_TIMEZONE_NAME on Windows |
| `workbench.output.notifications` | P2 | TESTED | Notifications and output channels | Messages have no buttons and no progress; a server's question is shown and answered with nothing; Do Not Disturb lasts until the window closes; Lines in the Output panel aren't wrapped or selectable; Open Output in Editor has the whole text; No filter, log levels or log files |
| `workbench.window.multi` | P2 | TESTED | Multiple windows | Each window is a process of its own; Editors can't be moved into a window of their own; Quitting one window leaves the others, and only the last one's files come back |
| `workbench.agents.panel` | P1 | PARTIAL | Agents panel: talk to coding agents, approve what they run, review their edits | Agents are named under codered.agents in the user's own settings and run in their own process group/job over Agent Client Protocol 1. No built-in model, account or network access. No real agent (Claude Code, Codex or other) has been tried; only fake ones, and the process and process-group tests are shell scripts that do not run on Windows. Not tried on Linux or Windows.; Conversations are saved per folder outside the workspace (up to 100 sessions, ~1 MB each) and can be listed, reopened, deleted, and resumed or loaded when the agent supports session/resume or session/load; sessions from agents without resume/load can only be read when reopened.; No terminal capability, MCP servers, images, or elicitation. Links in agent replies are shown in full text rather than clickable.; Review is per file: a comparison with the text before the first write, Keep and Undo. No keeping or undoing single changes. A file the agent made is undone by moving it to the Trash.; Reading and writing through the protocol stay inside the open folders, but an agent is an ordinary program: it can read, write and run things directly, without asking the editor.; Writing asks first when a file has unsaved changes or a part of its path starts with a dot or is a workspace file; other files that decide what runs, such as Makefiles, are written without asking. Hard links leading outside cannot be told apart.; The panel sits on the side opposite the primary side bar and cannot be moved elsewhere. Its width is not remembered between runs. |
| `workbench.settings.explorer` | P1 | TESTED | Explorer sort order, file nesting, auto reveal and exclusions, copied path separators, decorations, indent, the language of a new file, and what auto save leaves alone | Names are ordered by our own approximation of Intl.Collator, not the system's; workbench.tree.indent is the explorer's only; explorer.sortOrder foldersNestsFiles still sorts as default even with file nesting enabled; File nesting applies to the local explorer tree; the remote explorer stays flat |
| `workbench.settings.search` | P1 | TESTED | Smart case, searching while typing, how many results, folding, order, line numbers, the word at the cursor, and the search ignore and quick-access settings | search.sortOrder is applied when the search has finished; search.quickAccess.preserveInput is read in user and workspace layers but Quick Search (the `%` quick access provider) is not implemented, so it has nothing to restore; search.useIgnoreFilesInFindFiles is read and scoped as window configuration and App.find_files_heeds_ignores mirrors upstream policy, but there is no extension host or workspace.findFiles API yet; search.useGlobalIgnoreFiles and search.useParentIgnoreFiles work for search and Quick Open; `.rgignore` and git config includes are not read |
| `workbench.settings.window-and-tabs` | P1 | TESTED | window.title, titleSeparator and the tabs' place, icons and close button; closing what's deleted | window.title: folderLocation is empty |
| `workbench.settings.scm-and-problems` | P1 | TESTED | scm.diffDecorations, problems.sortOrder, git.enableSmartCommit, smartCommitChanges, confirmSync, enableStatusBarSync, showCommitInput, openDiffOnClick, showInlineOpenFileAction and showPushSuccessNotification | Status bar items have no tooltips and the busy sync icon does not spin; busy sync and publish commands are disabled; Publishing uses CodeRed's existing origin-only push flow, with no remote picker or extension remote publishers |
| `workbench.settings.debugging` | P3 | TESTED | debug.* settings: saveBeforeStart, onTaskErrors, confirmOnExit, openDebug, openExplorerOnEnd, focus on break, status bar entry and colour, toolbar location, launch button, overview ruler, middle click, variable types, and the debug console's close, collapse, line limit, wrapping and font; which files take breakpoints, lazy variables, the breakpoints tree, the slow preLaunchTask message and remembering the task-error choice, triggered breakpoints, inline breakpoint places and what a click on a breakpoint does, inline values (with textDocument/inlineValue from a language server), and in the debug console suggestions from the adapter and from history, and a filter with named presets | saveBeforeStart: saving an untitled editor asks for a name without holding the start back; onTaskErrors: the question has no 'Remember my choice'; toolBarLocation: commandCenter shows the floating toolbar, there being no command center; gutterMiddleClickAction: triggeredBreakpoint does nothing, and neither does a middle click on a breakpoint; showInStatusBar: the launch configuration's folder isn't named; focusWindowOnBreak is tested as far as the request to the window; console.fontFamily: the window's measuring of the font is not tested |
| `workbench.settings.files-safety` | P1 | TESTED | files.* settings: readonlyInclude, readonlyExclude, readonlyFromPermissions, enableTrash, saveConflictResolution, trimTrailingWhitespaceInRegexAndStrings, restoreUndoStack, dialog.defaultPath; problems.autoReveal, showCurrentInStatus and visibility | Read-only settings are not applied to remote files; there is no command to set a file writeable for the session; enableTrash off: a folder, or a file over the undo limit, can't be brought back; no offer to delete for good when the Trash refuses; trimTrailingWhitespaceInRegexAndStrings follows the grammar's string colouring; a regular expression the highlighter doesn't colour as a string is trimmed; restoreUndoStack: history of closed files is kept in memory only, up to 20 MB of text; dialog.defaultPath: the system file dialogs' use of it is not tested; problems.autoReveal opens and scrolls to the file's group without selecting a problem |
| `workbench.settings.git-commit-sync-branches` | P1 | TESTED | git.* settings for committing (sign off, signing, user config, empty and unverified commits, smart commit prompt, saving first, post-commit push or sync, message validation), syncing (force push, fetch, prune, tags, rebase, autostash, autofetch), branches (prefix, blank character, name rule, protection, sort order, checkout types, pull first, default name), status (untracked files, counts, submodules, renames, limit, refresh, git.path) and scm.* (count badge, list sort, message box size, gutter marks), with the commands Commit Empty, Commit (No Verify) and Push (Force) | Settings are the window's: a workspace folder's own git settings don't apply per repository; --force-if-includes and --autostash are passed without checking Git's version; they need Git 2.30 and 2.27; Settings Sync still uses the git on the PATH; git.statusLimit cuts the list after Git's whole answer is read, and doesn't offer to add to .gitignore; git.autofetch doesn't ask whether to turn itself on, and doesn't notice metered connections; git.branchProtection uses CodeRed's glob matcher, which has no extglobs; scm.diffDecorationsIgnoreTrimWhitespace also applies to the tint in the working file's side-by-side view; Tests use POSIX env, sh and chmod, so they are run on macOS only |
| `notebooks.format` | P1 | TESTED | Notebooks (.ipynb, nbformat 4) read and written without losing anything | nbformat 2 and 3 open as read-only text; VS Code upgrades them; Saving an untouched notebook gives back the same bytes. Cells that are changed are written as upstream writes them |
| `notebooks.editor` | P1 | PARTIAL | Notebook editor: code, Markdown and raw cells, outputs, Find and Replace across cells, Go to Line, word and snippet suggestions in cells, multi-cell selection, cell commands and their keys, undo, hot exit | Find and Replace search cell sources across cells; Select All Occurrences (FindAll), folding, dragging cells, outline and notebook diff are not there yet; Suggestions in cells cover local/cross-cell words, snippets and tab completion; no completions, hover or problems from a language server in cells; Undo is one list for the whole notebook; HTML output is shown as its plain text; JavaScript, widgets, LaTeX and JPEG outputs aren't shown; Markdown cells don't show pictures or tables as VS Code does; A picture partly scrolled past the top isn't drawn; Long output shows its first 30 lines with no way to see the rest; Every keystroke copies the file's text once, so very large notebooks type slower; Seen only on macOS, in pictures without a window |
| `notebooks.execution` | P1 | PARTIAL | Running notebook cells on a Python kernel: run, run all, above, below, interrupt, restart, pick a kernel, and timing/status marks | Run on a real kernel (ipykernel 6.31.0) only on macOS, with one small notebook; the tests use fake helpers; Python only; the kernel picker lists interpreters from python.defaultInterpreterPath, PATH, conda locations and trusted virtualenvs, without running them to ask their version. Folder interpreters are only offered from trusted folders; input() isn't answered; update_display_data is ignored; What a running cell has put out goes into the file when it ends, and is lost if CodeRed quits first; Timing is measured with the window clock to 0.1s; only a cell's last run time and outcome are shown; No variables view |
| `workbench.editor.limit` | P2 | TESTED | workbench.editor.limit.* closes least-recently-used saved editors |  |
| `testing.explorer` | P1 | PARTIAL | Testing view: Test Explorer tree and list modes, filtering (@failed, @executed, @doc, !exclude), sorting, counts, gutter marks, inline failure messages, editor line coverage marks & toggle, continuous run indicators, Test Results panel | Built-in runners only (Python unittest/pytest, Rust cargo test, Go go test, Vitest, Jest, Blood); extension test controllers aren't supported; No dedicated Test Coverage sidebar tree, test profiles picker, or multi-run history switcher (coverage summaries appear in Test Explorer, Test Results, and editor gutter/lines); Seen in headless screenshots on macOS only; not yet exercised in a live window on macOS, Linux or Windows |
| `testing.execution` | P1 | PARTIAL | Discovering, running, debugging, covering, and watching tests in trusted folders: run/debug/coverage for all, file, cursor, failed, last, cancel, continuous run on save/watcher, testing.saveBeforeTest, testing.automaticallyOpenResults | Verified with real tools on macOS for Python unittest (including coverage), Blood (`blood test`), and Rust (`cargo test`), plus fake DAP adapter for test debugging; pytest, Go (`go test -json`), Vitest and Jest are verified only by parser/scanner/launch-config unit tests; One test job runs at a time (serial queue); workspace discovery is bounded to 4,000 folders and 2,000 test files; Rust doctests aren't run; Cargo and Blood coverage collection requires an external report unless parsed from LCOV/JSON |
| `workbench.userDataSync` | P2 | TESTED | Settings Sync: configure, turn on/off, sync now, and Synced Data editor; settings, keybindings, snippets, tasks, UI state/globalState, and extension manifests merge through a local folder, optionally a Git repository there, with per-part toggles, synced machines, and backup compare/restore | Syncs to a local folder (iCloud Drive, Dropbox, Syncthing or similar) or a Git repository there through the git program; no VS Code sync service or account; Each JSON file keeps its comments and order, and a change of comments alone isn't synced; extension manifests sync disabled flags for already-installed extensions without installing or running code; Git pull, commit and push run only after Settings Sync is turned on and the window is trusted; pull uses --ff-only and Git failures are reported rather than retried |
| `workbench.scm.repositories` | P1 | TESTED | Several repositories in a window: folders, submodules and worktrees found, listed and chosen; branches, stashes, tags and worktrees under a repository with upstream's actions |  |
| `workbench.scm.tree` | P1 | TESTED | Changes as a tree or a list, compact folders, and revealing the file being edited |  |
| `workbench.scm.blame` | P1 | TESTED | Blame after the line and in the status bar, with templates, staged and compared texts, and a hover with its actions; the status item opens the commit | The hover has no avatar and no link to the commit on the web; Dates follow the locale for those in app/src/locale_dates.blood; others are year-month-day |
| `workbench.scm.graph` | P1 | TESTED | The graph of commits with incoming and outgoing changes, badges, paging, a picker of refs, the base branch, and all of a row's changes in one editor | The picker chooses one ref at a time and the choice is not kept |
| `workbench.explorer.timeline` | P1 | TESTED | Timeline of the file's commits, staged and uncommitted changes | No local history; the newest 200 commits |
| `workbench.scm.commit-clone-worktree` | P1 | TESTED | Commit editor, action button, stash, diagnostics hook, checkout lists, clone, worktrees and working sets | Git asks for passwords in a box on macOS and Linux, not on Windows; A working set is the open files, not the arrangement of editor groups; The Windows junction for git.worktreeSymlinkFolders has not been run on Windows |
| `workbench.localHistory` | P1 | TESTED | Local history: copies on save in the settings folder, compare, restore after asking, workbench.localHistory.* |  |
| `workbench.quickOpen.memory` | P1 | TESTED | Command palette history, preserveInput and closeOnFocusLost |  |
| `explorer.compactFolders` | P1 | TESTED | Compact folder rows, single-folder workspace unfolding and single-click editor focus | Folders sharing a row cannot be chosen one by one. |
| `workbench.openEditors` | P1 | TESTED | Open Editors view with ordering and sizing settings | The view cannot be resized by dragging and has no context menu or group buttons. |
| `workbench.lists` | P1 | TESTED | List and tree settings: clicking, scrolling, scroll bars, indent guides and sticky scroll | Some settings reach only the explorer; see docs/SETTINGS.md. |
| `workbench.listFind` | P1 | TESTED | Type navigation and find with highlight or filter in the explorer (closed folders included), search results, Source Control, Run and Debug, Testing, Problems, references, Open Editors, Timeline, the Source Control graph, peeked references and breadcrumb lists |  |
| `workbench.searchView` | P1 | TESTED | Search view settings: replace preview, seeding, decorations, actions position and following links | A folder that several links lead to is searched through one of them only.; Closed notebooks are searched by cells only with search.experimental.closedNotebookRichContentResults; open ones by their file text |
| `workbench.searchTree` | P1 | TESTED | Search results as a tree of folders | Folder rows cannot be replaced. |
| `workbench.quickSearch` | P1 | TESTED | Quick Search for text in files, and its preserveInput setting | No preview while moving through the results and no button to open them in the Search view. |
| `workbench.findPasteboard` | P1 | TESTED | search.globalFindClipboard shares the Mac find pasteboard | Mac only, as upstream; the test does not run pbcopy or pbpaste. |
| `workbench.problemsTable` | P1 | TESTED | The Problems view as a table |  |
| `workbench.searchEditor` | P1 | TESTED | The search editor: query boxes, results with context lines, clicks and its settings | No match highlighting, .code-search files, only-open-editors or ignore-settings switches, or delete-file-block command; the prior configuration is not kept across restarts. |
| `workbench.trusted-domains` | P1 | TESTED | Links open without a question for trusted domains and for files of trusted folders; Manage Trusted Domains; workbench.externalBrowser | Configure Trusted Domains does not offer "all subdomains": that needs the public suffix list; Other schemes than http and https are still asked about |
| `workbench.layout-settings` | P1 | TESTED | Compact activity bar, icon click behaviour, panel and chat titles as pictures, header actions on hover, title bar layout buttons, notification position |  |
| `workbench.startup-and-secondary-side-bar` | P1 | TESTED | startupEditor, watermark tips, secondary side bar default visibility and maximizing |  |
| `workbench.ask-in-chat` | P1 | TESTED | Ask in Chat at the end of the command palette |  |
| `workbench.editor.modal` | P2 | TESTED | useModal all: editors open in a group over the window that can be moved into the editor area and asks about unsaved text | The overlay cannot be maximized, moved to a window or split, and has no previous and next arrows |
| `workbench.editor.split-in-group` | P2 | TESTED | Split Editor in Group: two views of one file in one tab with their own cursors and scroll positions, horizontal or vertical, kept in the session | Text files only; the divider between the sides cannot be dragged |
| `workbench.layout-control` | P2 | TESTED | Layout control: Customize Layout with toggles, the menu dropdown, the editor actions' menu, and a title bar under a compact or hidden menu bar with the command center and its hover | Customize Layout has no panel alignment or quick input position, which CodeRed does not have |
| `workbench.editor.handoff` | P2 | TESTED | Moving an editor with unsaved or untitled text into a new window: written down first, and the tab goes only once the new window has it | Undo history does not go along, and text that is not saved cannot be copied, only moved |
| `workbench.settings-editor` | P1 | TESTED | Settings editor with search and its filters (@modified, @id, @tag, @feature, @lang), table of contents, User, Workspace and folder targets, a gear per row and lists and objects changed in place; default settings and shortcuts as files; settings applied to all profiles |  |
| `workbench.editors.which-editor` | P2 | TESTED | Editor associations, Reopen Editor With, default editor, and the question before a very large or binary file | Only the text and notebook editors can be named; The large and binary file questions are dialogs, not pages in the editor; workbench.diffEditorAssociations is not read: every comparison is a text comparison |
| `workbench.editors.view-state` | P2 | TESTED | Each editor's scroll position, cursors and closed folds per group, shared across groups, and over restarts | Two windows on one folder write the same file; the last one wins |
| `workbench.editors.navigation-history` | P2 | TESTED | Go Back and Go Forward, their scope, recently used editors, mouse buttons 4 and 5 and swipes | Mouse buttons and swipes on macOS only, not tested with hardware; No Go Back in Edit or Navigation Locations |
| `workbench.editors.locked-groups` | P2 | TESTED | Lock, unlock and automatically lock editor groups; Close All and Close Saved of a group |  |
| `workbench.editors.group-actions` | P2 | TESTED | Editor actions in the tab bar or title bar, and the new tab button | Only Split, Unlock and More Actions |
| `workbench.editors.tab-drag` | P2 | TESTED | Dragging tabs to reorder, move, copy, split or open a window; Move and Copy Editor into New Window | Only saved files go to another window; Maximizing a new window is macOS only and untested in a live window |
| `workbench.editors.language-mode` | P2 | TESTED | Change Language Mode, and detecting the language of untitled files from their text | A hand-written guesser of sixteen languages, not upstream's model; The chosen language is not kept over restarts |
| `workbench.editors.empty-hint` | P2 | TESTED | The hint in an empty untitled file |  |
| `workbench.editors.centred-sashes` | P2 | TESTED | Dragging the edges of the centred layout |  |
| `workbench.itemHover` | P2 | TESTED | A box naming buttons, tabs, the activity bar and list rows after workbench.hover.delay | workbench.hover.reducedDelay is only used upstream by chat session rows and the chat status dashboard, which CodeRed has not. |
| `workbench.pageTabs` | P2 | TESTED | Settings (with useModal off), Welcome and the binary or very large file placeholder as editor tabs that split, close and come back without asking to save | Only Settings can lie over the window as a modal editor |
| `workbench.settings.toc` | P2 | TESTED | The settings editor table of contents, nested as upstream |  |
| `workbench.activityBar.row` | P2 | TESTED | workbench.activityBar.location top and bottom | activityBar.autoHide does not apply: the five views cannot be hidden |
| `workbench.scm.merge-editor` | P1 | TESTED | git.mergeEditor: both sides, a result begun from the base, a base view, checkboxes, layouts and the question before closing with conflicts |  |
| `workbench.product-icon-theme` | P2 | TESTED | Product icon themes from extensions (workbench.productIconTheme) | Only icons with an upstream counterpart are replaced; woff2 fonts are not read; No picker command |
| `workbench.editors.viewers` | P1 | TESTED | Markdown preview and picture preview as editors, with showPreview, editor associations and Reopen Editor With | Nothing is fetched; pictures a Markdown file names are shown only inside the open folders, or beside a file that is in none; No HTML, SVG pictures are not drawn, and table columns are not aligned as the dashes ask; A picture is not zoomed by the wheel, has no context menu or toolbar, and says its zoom, dimensions and size under the picture rather than in the status bar |
| `workbench.editors.terminal` | P1 | TESTED | Terminals in the editor area: create, move to and from the panel, split, confirmOnKill | Terminal tabs come back after a restart as plain text with no shell until Enter; the panel's terminals don't come back; No dirty mark on a tab with a running program; On Windows a running shell is taken to have child processes |
| `workbench.modern-ui` | P2 | TESTED | Upstream's Modern UI look behind workbench.experimental.modernUI (off by default here): floating cards, sash grips, connected and pill editor tabs, title-case view headers, translucent pop-ups, compact density and workbench.sizeCustomizations | Off by default, where upstream has it on; No blur behind translucent pop-ups: Blood 0.0.30 has none within a window; Connected panel tabs are drawn as pills; section header height, notification rows, title bar spacing and the inactive window shade are unchanged; Not tried in a real window, on Linux or on Windows |

## extensions

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `extensions.host.process` | P2 | PARTIAL | Isolated extension host with RPC | Needs Bun, which is not shipped; One host for each window, not restarted by itself if it fails |
| `extensions.host.activation` | P3 | PARTIAL | Activation events | onLanguage, onCommand, onView, onStartupFinished, workspaceContains and * only |
| `extensions.api.vscode-js` | P3 | PARTIAL | Run VS Code JavaScript extensions | No custom editors, debuggers, source control or terminals; Beside a configured language server, extensions only add problems, quick fixes, suggestions, hover text and formatting; Secrets are kept for one run only; Extensions' commands are not in the command palette |
| `extensions.api.decorations` | P2 | PARTIAL | What extensions draw in the text: backgrounds, borders, underlines, colours, words before and after, overview ruler marks, gutter icons and hover text | No pictures before and after text; one gutter icon to a line, from a file or a data: address; No bold, italic or other letter sizes on the text itself; Opacity is one fixed step; At most 20,000 of a kind in a file, and 2,000 beside the scroll bar |
| `extensions.api.tree-views` | P2 | PARTIAL | Side panels of extensions: trees with icons, notes, checkboxes, actions and menus, welcome text with buttons, badges, and places on the activity bar | Views for the Explorer, Source Control, Debug, Testing and Remote are in a panel named after the extension; No dragging, choosing several rows or filtering; At most 5,000 rows to a view; Pictures from the web are not fetched |
| `extensions.api.webviews` | P2 | PARTIAL | Webview panels and sidebar webview views (createWebviewPanel, registerWebviewViewProvider, postMessage, asWebviewUri, state persistence and serialization) | Rendered into CodeRed's Canvas from structured HTML/DOM rather than a full browser engine; arbitrary CSS layouts, Canvas/WebGL and remote network fetches are not supported; Scripts run in an isolated node:vm DOM + acquireVsCodeApi() runtime; browser APIs outside core DOM, events, timers, localStorage and messaging are omitted; No custom editors or webview editor insets |
| `extensions.api.declarative` | P2 | PARTIAL | Declarative contributions: themes, grammars, snippets, keymaps | Partial theme, snippet and grammar support; Icon themes: no WOFF2 fonts or bitmap pictures, no product icons; Shortcuts for built-in commands without arguments only |
| `extensions.api.native-plugins` | P3 | NOT STARTED | Sandboxed WebAssembly or process plugins |  |
| `extensions.marketplace.openvsx` | P3 | PARTIAL | Extensions view: installed and featured extensions with icons, pages with READMEs; find, install, update and uninstall from Open VSX | Needs Bun, which is not shipped; The featured list is fixed and chosen by hand; no recommendations by workspace, and no older versions; An extension's page has no features tab, and pictures in its README that are elsewhere on the web are not shown; No automatic updates; The first 40 results of a search |

## platform

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `platform.macos.app` | P0 | PARTIAL | macOS app bundle and window | Bundle is signed for this Mac only: signing for others needs an Apple Developer ID certificate; Apple silicon only |
| `platform.macos.menus-dialogs` | P1 | PARTIAL | Native menu bar and file dialogs | Open and save panels are written but weren't tried by hand |
| `platform.macos.signing` | P2 | NOT STARTED | Signing and notarisation |  |
| `platform.linux.app` | P1 | PARTIAL | Linux Wayland and X11 | One person has run it on a real desktop (KDE Plasma on Wayland); CI types, saves and copies in a window on a virtual display; File dialogs come from kdialog or zenity, tried in a window under X11; without either, our own list |
| `platform.windows.app` | P2 | PARTIAL | Windows 11 | Uses pinned desktop fix; Native window unverified |
| `platform.cli.open` | P1 | TESTED | Command line open files, folders, line:column | No --diff or --merge: they're refused with a message; Text piped in with - isn't read; A window comes to the front by itself only on the Mac; Files opened from Finder don't arrive |
| `platform.url.protocol` | P3 | NOT STARTED | URL protocol and file associations |  |
| `platform.update.auto` | P3 | NOT STARTED | Auto update |  |
| `platform.remote.ssh` | P3 | PARTIAL | Remote development | Covers ssh config host discovery with bounded includes, connect/close commands and unsaved-file prompts, non-blocking remote explorer listing, create/rename/delete (with delete confirmation), Quick Open, folder search (rg with grep fallback), open/edit/atomic save with conflict questions via errand, ssh -t terminals, status badge, window.title remoteName and screen reader labels; Verified against a local fake ssh helper on macOS; the Windows PowerShell helper and real hosts are untested here; Remote Git, replace-in-files, debug, language servers and notebooks are not remote yet; Remote paths and commands assume a POSIX shell on the host; remote Windows hosts are not supported |
| `platform.i18n` | P3 | NOT STARTED | Localisation |  |
| `platform.telemetry.none` | P1 | VERIFIED | No telemetry or unrequested network calls |  |
| `platform.crash.recovery` | P1 | TESTED | No data loss on crash | Up to half a second of typing can be lost |

## performance

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `performance.startup` | P0 | TESTED | Cold start to first frame |  |
| `performance.typing-latency` | P0 | TESTED | Keystroke to painted frame |  |
| `performance.scroll` | P0 | TESTED | Frame time while scrolling |  |
| `performance.idle-cpu` | P1 | TESTED | Idle CPU near zero |  |
| `performance.memory` | P1 | TESTED | Resident memory with a project open |  |
| `performance.binary-size` | P2 | TESTED | Application size |  |
| `performance.large-file-open` | P1 | TESTED | Open 100 MB file |  |
| `performance.large-edit` | P1 | TESTED | Edit cost independent of file size |  |
| `performance.long-line` | P1 | TESTED | Very long lines stay responsive | Drawn up to 40,000 bytes, then says how much isn't shown; `editor.stopRenderingLineAfter` isn't read and there's no Show more; No colours on lines over 20,000 bytes; Unwrapped, typing at the end of a 10 MB line takes about 10 ms |
| `performance.multi-cursor-scale` | P2 | TESTED | 10k cursors edit latency | Deleting with 10,000 cursors takes a little over one frame at 60 a second |
| `performance.search-scale` | P2 | TESTED | Find in large file and folder |  |

## editor

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `editor.settings.cursor-and-scrolling` | P1 | TESTED | The cursor's shape and blinking, the current line's mark, bracket matching and scrolling settings | editor.cursorBlinking: smooth, phase and expand blink as blink does; editor.mouseWheelZoom goes by the text zoom's steps |
| `editor.settings.typing` | P1 | TESTED | Overtyping and deleting closers, copying and pasting with several cursors, comments, word separators and the multi-cursor key |  |
| `editor.settings.view-room-and-marks` | P1 | TESTED | editor.padding.top/bottom, cursorHeight, renderFinalNewline, glyphMargin, selectionHighlightMaxLength, occurrencesHighlightDelay, wordBreak and wrapOnEscapedLineFeeds | cursorHeight, renderFinalNewline and glyphMargin are for file editors, not notebook cells; wrapOnEscapedLineFeeds, like upstream, only adds breaks while wrapping is on |
| `editor.settings.overtype` | P1 | TESTED | Overtype mode with its command, key and status, editor.overtypeCursorStyle and editor.overtypeOnPaste | Composed text from an input method replaces characters when it is committed, not while it is composed |
| `editor.settings.tab-stops` | P1 | TESTED | editor.indentSize, useTabStops, stickyTabStops, trimWhitespaceOnDelete and multiCursorLimit | Indenting does not realign a line that an onEnter rule put off its tab stop; No multiCursorMergeOverlapping setting: overlapping cursors are always merged |
| `editor.settings.folding-view` | P1 | TESTED | editor.foldingHighlight, foldingMaximumRegions and unfoldOnClickAfterEndOfLine | Nothing says that the region limit was reached; No foldingStrategy or foldingImportsByDefault: folding is by indentation and region markers only |
| `editor.settings.scrollbars` | P1 | TESTED | editor.scrollbar.verticalScrollbarSize, horizontalScrollbarSize, scrollByPage and ignoreHorizontalScrollbarInContentHeight | The bars of the file editors only; lists and panels keep their own |
| `editor.settings.suggest-kinds` | P1 | TESTED | editor.suggest.show... for each kind, showDeprecated, showIcons, showInlineDetails and showStatusBar, and editor.snippetSuggestions | editor.suggest.insertMode isn't read; snippetSuggestions top and bottom order within CodeRed's own ranking, not upstream's fuzzy score; There is no separate details pane, so showInlineDetails off hides detail text altogether; The showStatusBar action bar has only Insert/Select: no separate insert/replace ranges or resolvable details for Replace and Show More/Less |
| `editor.format-as-you-edit` | P1 | TESTED | editor.formatOnPaste and editor.formatOnType via the language server | Only runs when an active language server advertises range or on-type formatting |
| `editor.tab-completion-and-drag` | P1 | TESTED | editor.tabCompletion and editor.dragAndDrop for selected text |  |
| `editor.settings.suggest-behavior` | P1 | TESTED | editor.quickSuggestionsDelay, editor.acceptSuggestionOnCommitCharacter, editor.suggest.selectionMode and editor.suggest.reopenOnDelete | Quick suggestions still use CodeRed's word-start and code-only heuristic from editor.quickSuggestions rather than upstream's full token model; Reopened lists use CodeRed's server and word-suggestion fallback rather than filtering to the original providers; There are no inline completions, so editor.quickSuggestionsDelay applies only to CodeRed's completions |
| `editor.settings.find` | P2 | TESTED | editor.find.findOnType, cursorMoveOnType and closeOnResult |  |
| `editor.settings.language-features` | P1 | PARTIAL | The editor.* settings of language features: going to definitions and peeks, code actions, the suggestion list, links, linked editing, code lenses, inlay hints, colour decorators, rename preview, occurrences and the long line warning | Where it differs from upstream is said per setting in docs/SETTINGS.md (PARTLY in scripts/settings.py); colorDecoratorsActivatedOn, suggest.showCustomcolors, showIssues, showUsers and the inline suggestion accessibility settings are not read |
| `editor.settings.gaps-language-aware` | P2 | TESTED | Editor settings that go by token types (auto closing comments, paste, double click, locality, MARK headers), server document links, folding range refresh, unusual line terminators, huge files, find pasteboard | The find pasteboard is macOS only, as upstream |
| `editor.suggest.details` | P2 | TESTED | Suggestion details pane, completionItem/resolve, status bar labels | The pane cannot be resized, and whether it is open is forgotten when the window closes. |
| `editor.cursor.overlap` | P2 | TESTED | multiCursorMergeOverlapping: the losing cursor is dropped at edit time |  |
| `editor.color-picker` | P2 | TESTED | Colour picker on colour decorators | Writes hex, rgb and hsl only; textDocument/colorPresentation is not asked. |
| `editor.settings.paste-inlay-preview` | P2 | TESTED | Paste As and drop selectors with Markdown links, inlay hint hover, resolve and menu, suggestion preview taking text down, Refactor Preview with difference view, folding and grouping | Files from other programs can't be dropped into text; No HTML paste; A hint's menu opens the named file before looking for references |
| `editor.settings.row-heights-peek-editing` | P2 | TESTED | Code lens rows at upstream's height (editor.codeLensFontSize), a cursor and editing in a peek's code, and no bracket pair guides over five million bytes | No per-line heights or fonts from token themes; A peek's code has no suggestions, find or editor commands beyond moving, typing, the clipboard, undo and save; A file changed from a peek gets a tab |
| `editor.settings.column-widths-tab-walk` | P2 | TESTED | editor.letterSpacing for each language, Tab round the parts of the window with editor.tabFocusMode, code lenses that run the editor's own commands and go to places, and a suggestion shown ahead inside a wrapped line | Tab does not stop at editor actions, breadcrumbs, view titles, the title bar or the Chat view; Notebook cells and the editor of several changes keep the spacing set for every language; In a wrapped line, text taken down to a suggestion's last line is not wrapped again |
| `editor.settings.measured-widths-token-fonts` | P2 | TESTED | Characters placed by their measured widths, editor.fullwidthCharacterWidth, editor.wrappingStrategy, and a token theme's lineHeight, fontSize and fontFamily with editor.allowVariableLineHeights, editor.allowVariableFonts and, with a screen reader on, editor.allowVariableFontsInAccessibilityMode and wrapping by width | A line is measured, and takes its theme's sizes and families, once it has been shown; advanced wrapping counts a character of a file over 1 MB, or of a notebook cell, by columns until it has been measured; A family's italic is the face named <family>-Italic; none is slanted for it |

## scm

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `scm.change-box-actions` | P2 | TESTED | Stage or revert one change from its box and step between changes |  |
| `scm.graph-row-files` | P2 | TESTED | A row of the graph opens to its changed files and their comparisons | Files are listed flat, one comparison at a time |
| `scm.continue-amend` | P2 | TESTED | Continue for a merge or rebase, and Commit (Amend) |  |
| `scm.merge-editor` | P1 | TESTED | Three sides for a conflict with git.mergeEditor: accept either or both, conflicts counted, completing stages the file | Result keeps Git conflict marks rather than starting from the base; No base view or per-side checkboxes |

## lsp

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `lsp.file-operations` | P1 | TESTED | will and did Create, Rename and Delete files by registered filters, with files.participants.timeout | Not asked for files made by saving an untitled one or by a server edit; No preview and no progress notification |

## debug

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `debug.child-sessions` | P1 | TESTED | startDebugging child sessions as a tree, and debug.showSubSessionsInToolBar | A child starts its own process of the parent adapter; adapters that share one server process are not served |
| `debug.sources-disassembly` | P1 | TESTED | Adapter sources in read-only tabs and a disassembly view with instruction stepping and breakpoints | No opcode bytes or symbol names in the disassembly; No source breakpoints in adapter sources |

## accessibility

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `accessibility.screen-reader-detection` | P2 | TESTED | A running screen reader turns on the 'auto' behaviour of autoExpandLazyVariables, selectInitialPath and compactFolders | Asked of the system's own programs; not tried with a real screen reader |

## terminal

| id | P | Status | Description | Limitations |
|---|---|---|---|---|
| `terminal.color-and-icon` | P2 | TESTED | Change Color and Change Icon for terminals, and workbench.appearanceCustomization.enabled's one list of both | Shown only in the panel's terminal list; Not kept across a restart |
