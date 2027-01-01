# Upstream audit: behavioural contracts from Code - OSS

Source: `microsoft/vscode` at `2b340e82846db589c2575b1aee8aa9edb49c1479` (MIT). All paths below are relative to `src/vs/` unless they start with `src/`. Line numbers are for that commit. Behaviour described here was read from source; none of it was run.

Positions in VS Code are 1-based `(lineNumber, column)` where column counts **UTF-16 code units**. CodeRed's buffer (`core/src/buffer/buffer.blood`) stores **UTF-8 byte offsets** and counts UTF-16 units per piece. Every rule below that says "column" must be converted at the model boundary (LSP and extension APIs need UTF-16).

## Language associations

`editor/common/services/languagesAssociations.ts` checks configured patterns before built-in associations, matches path patterns against the full path and prefers longer matches. Equal lengths favour the most recently registered match. CodeRed folds ASCII case for this lookup.

## Shortcut conditions

`platform/contextkey/common/contextkey.ts` parses slash-delimited regular expressions, compares numeric values and tests array membership or object keys for `in`. CodeRed uses Blood regular expressions, string arrays and the keys of selected configuration objects.

## TextMate grammars and token colours

From `microsoft/vscode-textmate` v9.4.1, which `package.json` asks for as `^9.4.1`:

- `src/grammar/grammar.ts` `_collectInjections`: the grammar's own `injections`, then the grammars that extensions aim at the root scope or a dotted prefix of it, sorted by priority. `src/matcher.ts`: selectors with `L:`/`R:`, `-`, `|`, `,` and brackets; names in a selector match further and further into the stack.
- `src/grammar/tokenizeString.ts` `matchInjections`: the earliest start wins, the first of equals; an injection beats the rule only when it starts earlier, or at the same place with `L:`. `_checkWhileConditions`, `handleCaptures`: which scopes captures and begin, end and content names get. `src/rule.ts`, `src/utils.ts` `replaceCaptures`: `$1` and `${1:/downcase}` in names.
- `src/theme.ts`: rules sorted and inherited down the names; specificity is depth, then each parent's length, then the number of parents; `>`; what a rule leaves out comes from the scopes outside.

From `src/vs/workbench/`: `services/textMate/common/TMGrammarFactory.ts` and `textMateTokenizationFeatureImpl.ts` for `injectTo` and `embeddedLanguages`; `services/themes/common/colorThemeData.ts` for the default rule from `editor.foreground`, rules without a scope being ignored, and `editor.tokenColorCustomizations` (the groups' scopes, then `textMateRules`, general before theme-specific). Its `keywords` group holds `keyword - keyword.operator`, which `theme.ts` reads as a rule that never applies; that is copied.

## Saving before tasks

`workbench/contrib/tasks/browser/terminalTaskSystem.ts` uses `-Command` for PowerShell and `/d /c` for cmd. PowerShell invokes a quoted executable with `&`. Cmd wraps the entire command line when both command and argument are quoted.

`workbench/contrib/tasks/browser/abstractTaskService.ts` asks whether to save dirty editors in prompt mode. Declining still executes the task. CodeRed prompts for dirty named files and leaves untitled documents alone.

## Terminal

`workbench/contrib/terminal/browser/terminalGroup.ts` and `terminalActions.ts` give splits: a new pane beside its parent, focus moving among the panes of a group, and Next and Previous Terminal moving between groups. `workbench/contrib/terminal/common/terminalConfiguration.ts` and `platform/terminal/common/terminalPlatformConfiguration.ts` give the settings and their defaults, `platform/terminal/node/terminalProfiles.ts` and `terminalProfileResolverService.ts` the built-in profiles and which one is taken. CodeRed reads shell, arguments, environment and folder from a workspace only when it is trusted.

`workbench/contrib/terminalContrib/find` gives the find keys, Enter going up and the newest match being shown first. `terminalContrib/links/browser/terminalLinkParsing.ts` gives the forms of a line and column and what a path may be made of, and `terminalLocalLinkDetector.ts` the order of tries and the lines with spaces in their paths. CodeRed follows a link on Cmd+click (Ctrl elsewhere), asks before a web address is opened and takes only `http` and `https`.

## Tasks

`workbench/services/configurationResolver/browser/baseConfigurationResolverService.ts` gives how `${input:...}` is asked: the boxes, the default first in a list with `(Default)`, the last answer offered again, passwords not kept, and the errors. `common/variableResolver.ts` gives `${config:...}` and its errors.

`workbench/contrib/tasks/browser/runAutomaticTasks.ts` gives `runOn: folderOpen`: only a trusted workspace, not when the user's own `task.allowAutomaticTasks` is `off`, without asking when it's `on`, else asked once for a workspace, with the answer going to the user's settings. The user's own tasks aren't among them. Escape and Enter never allow in CodeRed, whose question is a box and not a notification.

Problems move with edits as the editor's markers do (`markerDecorationsService.ts`). Upstream moves the underlines and leaves the list; CodeRed moves both.

## Declarative extensions

`workbench/services/themes/browser/fileIconThemeData.ts` maps named icon definitions to files, extensions, folders, expanded folders, the workspace's own folders and languages, and `editor/common/services/getIconClasses.ts` says what a name can match. CodeRed takes the most particular: a name with its folder, a name, the longest suffix, the language, then the default. Light and high-contrast overrides come after. Icons are SVG files, letters of a font the theme brings, or letters of the window's font. Nothing outside the extension's folder is read. On 1 January 2027 every picture of Material Icon Theme 5.41.0 (1,261) and vscode-icons 13.0.0 (1,664) drew something; three with a round gradient the library can't draw get one colour instead. Seti, upstream's own theme, was looked at too. Product icon themes aren't supported.

`workbench/services/keybinding/browser/keybindingService.ts` accepts a single keybinding or an array. CodeRed applies the platform key (`mac`, `linux` or `win`) over `key` and gives user shortcuts precedence. Only existing commands without arguments are supported.

`workbench/services/textMate/common/TMGrammars.ts` links contributed grammars to languages by ID, scope name and relative path. CodeRed loads a grammar when a file first needs it, from packages that also declare their language's file suffixes.

`microsoft/vscode-textmate` 9.2.0, `src/grammar/tokenizeString.ts` and `src/rule.ts`, gives the order of things in a line: `while` conditions from the outside in, then the leftmost match with the end rule first, captures with rules of their own, and the ways out of rules that match nothing. `app/src/textmate.blood` follows it. On 1 January 2027 its colours were compared with those of vscode-textmate and vscode-oniguruma 2.0.1, with injections left out: 19 grammars and their samples from the VS Code repository and nine longer files, some 6,900 lines, without a difference.

`workbench/contrib/snippets/browser/snippetsService.ts` checks that snippet paths stay inside the extension and requires a language for ordinary JSON. `workbench/services/themes/common/themeExtensionPoints.ts` describes theme labels, IDs, paths and base themes. CodeRed resolves each path before checking containment and uses ordinary light and dark colours for high-contrast bases.

## Snippets

`workbench/contrib/snippets/browser/snippetsFile.ts` joins body arrays with newlines, expands prefix arrays and splits comma-separated scopes. `editor/contrib/snippet/browser/snippetParser.ts` orders numbered placeholders with zero last. The first placeholder of a number that has content gives it to the others, and a name that is neither a known variable nor given a default becomes a placeholder after the rest. `snippetSession.ts` selects all placeholders of a number together, applies their transforms on leaving and skips ones that were deleted. CodeRed follows these rules. It also stops at 20,000 parts, because placeholders that repeat each other can multiply without end.

## Colour themes

`workbench/services/themes/common/colorThemeData.ts` reads hex values from `colors` and appends inline `tokenColors` rules. CodeRed maps a subset onto its palette. It does not follow external paths or implement TextMate selector precedence.

## Line numbers

`editor/browser/viewParts/lineNumbers/lineNumbers.ts` uses absolute document distances for relative numbers and preserves the cursor line's own number. Interval mode shows the cursor, multiples of ten and the last line. CodeRed uses the final document line even with wrapping or folding. `editor/common/config/editorOptions.ts` defaults the minimum width to five characters and bounds it to 1–300.

## Named profiles

`platform/windows/electron-main/windowsMainService.ts` (`openInBrowserWindow`, `resolveProfileForBrowserWindow`) takes `forceProfile` by exact name and creates it on a miss, else the profile the workspace is tied to, else `window.newWindowProfile`, else that of the window last active, else the default. The result is tied to the workspace. `platform/userDataProfile/common/userDataProfile.ts` keeps those ties, and the command ids are in `workbench/contrib/userDataProfile/browser/userDataProfile.ts`. CodeRed does the same in `app/src/profiles.blood`. It differs in three ways: deleting takes one profile at a time, asks first and uses the Trash; a profile in use by another window can't be deleted or renamed; and `--profile` only looks at windows with that profile.

## 1. Piece tree and text loading

Sources: `editor/common/model/pieceTreeTextBuffer/{pieceTreeBase,pieceTreeTextBuffer,pieceTreeTextBufferBuilder,rbTreeBase}.ts`.

Loading (`pieceTreeTextBufferBuilder.ts`):
- A UTF-8 BOM at the start of the first chunk is stripped and remembered; it is written back on save.
- A chunk ending in `\r` or a high surrogate holds that unit back and prefixes it to the next chunk.
- EOL choice (`_getEOL`): with no line break, use the default (`files.eol`); if `cr + crlf > total / 2` choose `\r\n`; otherwise `\n`. Note lone `\r` counts towards CRLF.
- EOL normalisation (default on): if the file contains any break that differs from the chosen one, **every** `\r\n|\r|\n` is rewritten to the chosen EOL. A mixed-EOL file is therefore normalised on load.
- Every inserted text is also rewritten to the buffer EOL (`PieceTreeTextBuffer.applyEdits`).

Tree:
- Red-black tree; each node keeps the left subtree's length and line-feed count. Original chunks are immutable; typed text is appended to one change buffer, and an insert at the end of the last change grows that piece (`insert`, `appendToNode`).
- Pieces are split so none exceeds 65535 units, never between a surrogate pair or after a `\r` (`createNewPieces`).
- When EOL is not guaranteed `\n`, edits must never leave `\r` and `\n` in two pieces as two line breaks: `validateCRLFWithPrevNode`, `validateCRLFWithNextNode`, `fixCRLF`, and the in-insert cases. (CodeRed avoids this by counting only `\n`.)
- `createSnapshot` gives an immutable reader used for save and backup.

Edits (`applyEdits`):
- Edits in one batch are expressed against the pre-edit document. Overlapping ranges throw; touching ranges are allowed.
- They are applied bottom-up (sorted by range end descending; equal ranges keep caller order in the result).
- Inverse edits are computed in the same pass; they are what undo stores (`TextChange{oldPosition, oldText, newPosition, newText}`).
- Batches of 1000 or more untracked edits are collapsed into one.

## 2. Position validation and surrogates

Source: `editor/common/model/textModel.ts` `_validatePosition` (about line 1028), `validateRange` (about line 1090).
- NaN becomes 1; fractions are floored.
- `line < 1` gives `(1,1)`; `line > lineCount` gives end of document; column is clamped to `[1, lineLength + 1]`.
- A position between a high and low surrogate moves **left**, before the pair.
- A non-empty range with an end inside a pair is widened to cover the pair (start moves left, end moves right). An empty range is only moved left.
- `getOffsetAt` uses the relaxed form (no surrogate adjustment).
- Character-wise movement and Backspace step over whole code points; Backspace uses `strings.getLeftDeleteOffset`, which also removes emoji plus modifiers or ZWJ sequences as one unit (`cursorDeleteOperations.ts`). Arrow keys use `nextCharLength`/`prevCharLength` from `base/common/strings.ts`.

## 3. Cursor and selection

Sources: `editor/common/cursor/{cursor,cursorCollection,oneCursor,cursorMoveOperations}.ts`, `editor/common/core/cursorColumns.ts`, `editor/common/cursorCommon.ts`.
- A selection is `(selectionStart = anchor, position = active)`; direction matters and is preserved.
- Left/right without Shift on a non-empty selection collapses to its start/end without moving further. With Shift the anchor stays.
- Up/down on a selection without Shift starts from the selection start (up) or end (down).
- Vertical movement works in **visible columns**: tab advances to the next tab stop, full-width characters and (roughly detected) emoji count 2. The difference between wanted and reached column is kept in `leftoverVisibleColumns`, so a short line does not lose the column. Horizontal movement resets it to 0.
- Up on the first line moves to column 1; Down on the last line moves to the line end. At the document's first/last position the leftover is cleared.
- Home: first non-whitespace column; if already there, column 1. A whitespace-only line goes to column 1. End: last column, and sets the leftover to "max" (stick to end) when the command asks for sticky.
- Multiple cursors are normalised after every change (`CursorCollection.normalize`, option `multiCursorMergeOverlapping`, default true): sorted by start; merged if ranges **overlap**, or if they **touch and at least one is empty**. The survivor is the lower index (primary wins); direction follows the survivor, unless the loser was the last added cursor.
- When several cursors' edit operations overlap, the cursor with the higher index is dropped (`CommandExecutor._getLoserCursorMap`).
- Escape: with several cursors, keep the primary; then collapse its selection.

## 4. Word operations

Sources: `editor/common/core/{wordHelper,wordCharacterClassifier}.ts`, `editor/common/cursor/cursorWordOperations.ts`, `editor/contrib/wordOperations/browser/wordOperations.ts`.
- Default `editor.wordSeparators`: `` `~!@#$%^&*()-=+[{]}\|;:'",.<>/? `` (`USUAL_WORD_SEPARATORS`). `_` is a word character.
- Three classes: Regular, Whitespace (space and tab only), WordSeparator. A "word" is a maximal run of one non-whitespace class; separator runs are words too. Optional `editor.wordSegmenterLocales` uses `Intl.Segmenter` (default empty).
- A separate regexp (`DEFAULT_WORD_REGEXP`, numbers like `-1.5` count as one word; languages can override) is used for "word at position", which drives Cmd+D, double-click expansion through `getConfiguredWordAtPosition`, and completion.
- Word left (Cmd/Ctrl+Left; Alt+Left on macOS; `cursorWordLeft`, type WordStartFast): at column 1 go to the previous line end, then to the start of the previous word. With a single cursor, if that "word" is one separator followed by a regular character, skip it too.
- Word right (`cursorWordEndRight` / `cursorWordRight`, type WordEnd): at line end move to the next line first, then to the end of the next word, with the same single-separator skip.
- Delete word left (`deleteWordLeft`, WordStart, with whitespace heuristics): if there are 2 or more spaces/tabs before the caret, delete just that whitespace; otherwise delete to the previous word start (to column 1, or join with the previous line, if there is none). An auto-closing pair around the caret is deleted as a pair.
- Delete word right (`deleteWordRight`, WordEnd): if there is any whitespace right of the caret, delete only that; otherwise delete to the next word end, joining lines at the end of a line.
- Word-part variants split camelCase, snake_case and kebab-case.

## 5. Multi-cursor and Cmd+D

Source: `editor/contrib/multicursor/browser/multicursor.ts`.
- Cmd+D (`addSelectionToNextFindMatch`):
  1. With several cursors that do not all hold the same text: only expand each empty one to its word, and stop.
  2. Starting a session from a single empty selection: search is **whole word and case sensitive**; the first press selects the word under the caret and adds nothing.
  3. Starting from a non-empty selection: whole word and case follow the find widget options (`editor.selectedTextMatchMode`, default `findOptions`); both default off, so substrings match, case insensitively.
  4. Each later press searches forward from the end of the **last added** selection, wrapping.
  5. The session ends when selection changes by other means, editor blurs, or options change.
- Cmd+K Cmd+D moves the last selection to the next match (skip). Cmd+Shift+L selects all matches, keeping the match under the original cursor primary. Cmd+F2 does the same for the current word.
- Cursor undo (Cmd+U, `editor/contrib/cursorUndo`) is separate from text undo.
- Add cursor above/below: Alt+Cmd+Up/Down on macOS, pushes an undo stop first. Shift+Alt+I puts a cursor at the end of each selected line.
- Paste with n cursors: if the clipboard has n lines (or came from n cursors), one per cursor, else the whole text at each (`editor.multiCursorPaste`, default `spread`).

## 6. Edit operations

Sources: `editor/common/cursor/{cursorTypeOperations,cursorTypeEditOperations,cursorDeleteOperations}.ts`, `editor/browser/coreCommands.ts`.
- Typing order of interceptors: Enter, auto-indent, over-type of auto-closed character, auto-close pair, surround selection, electric character, plain insert.
- Enter keeps the current line's leading whitespace (at least), then applies language indent/onEnter rules (`editor.autoIndent`, default `full`).
- Auto-inserted whitespace is removed on the next edit if the line is still only that whitespace (`trimAutoWhitespace`, default true; `textModel._pushEditOperations`).
- Backspace inside leading indentation deletes back to the previous indent stop (`useTabStops`, default true).
- Copy/cut with an empty selection takes the whole line (`emptySelectionClipboard`, default true); pasting such a clip inserts above the current line. Cut of the last line also removes the preceding break.
- Tab with a non-empty multi-line selection indents lines; with an empty selection on a blank line it goes to the computed indent; otherwise inserts to the next indent stop. Shift+Tab outdents.

## 7. Undo and redo

Sources: `editor/common/model/editStack.ts`, `platform/undoRedo/common/undoRedoService.ts`, `editor/common/cursor/{cursor,cursorTypeEditOperations,cursorDeleteOperations}.ts`, `editor/browser/coreCommands.ts`.

Model: an **open** stack element absorbs every further `pushEditOperations` on that model, appending compressed changes, until something calls `pushStackElement()` (which closes it). There is **no timer**. An element records before/after cursor states, before/after EOL and version ids.

`EditOperationType` = Other, DeletingLeft, DeletingRight, TypingOther, TypingFirstSpace, TypingConsecutiveSpace.

Close the current element **before** an edit when:
1. Typing a plain character: typed `" "` gets FirstSpace if the previous type was not a space type, else ConsecutiveSpace; anything else is TypingOther. Then, in order: previous is typing and new is not: close. Previous is FirstSpace: **do not** close. Otherwise close if the normalised types differ (both space types normalise to "space").
   - Result: `abc def` gives stops before the space (`abc` | ` def`), and a single space stays grouped with the word after it. With two or more spaces, the spaces form their own group and the next word starts another.
2. Previous type was Other or a deletion and now typing: types differ, so close (by rule 1).
3. Backspace: close if the previous type is not DeletingLeft, or any cursor's deletion spans lines. Delete key: same with DeletingRight.
4. Enter, auto-indent, auto-close open character, surround, over-type with interceptors: close before. Plain over-type of an auto-closed character follows rule 1 with TypingOther.
5. Paste: close before **and after**. Cut: before and after. Tab, Shift+Tab: before and after. Line operations (move, copy, delete, sort, comment, join, case transforms): `pushUndoStop` around them.
6. Any cursor movement or selection command (arrows, Home/End, word moves, click, select all, cancel selection) closes the element, even with no edit (`coreCommands.ts`, 21 `pushStackElement()` calls). Add-cursor and replace/replace-all do too.
7. Any model change not made by the cursor controller (including undo/redo) resets the previous type to Other.
- IME composition edits are TypingOther, so a composition session stays in one element.
- Saving does **not** close the element in the model code read here; save participants push their own stops.

Undo/redo:
- Undo applies the inverse changes and restores the **before** selections, EOL and alternative version id; redo restores the after state. Dirty state clears when the alternative version id equals the saved one (`textFileEditorModel.onModelContentChanged`), so undoing back to the saved text makes the file clean.
- A new edit discards the redo stack.
- EOL change (`pushEOL`) is undoable.
- Multi-file edits (rename) are one workspace element, undone together.

## 8. Move and copy lines

Sources: `editor/contrib/linesOperations/browser/{moveLinesCommand,copyLinesCommand,linesOperations}.ts`.
- Affected lines: all lines touched by the selection; if it ends at column 1 of a later line, that last line is excluded.
- Move: the neighbouring line is moved to the other side of the block; selection travels with the text. No-op at the first/last line. Indentation is re-adjusted from language rules when `autoIndent` is `full`.
- Copy down (Shift+Alt+Down) inserts the copy above and leaves the selection on the **lower** copy; copy up leaves it on the upper. Duplicating an empty line moves the caret down for copy down.
- Each command is wrapped in undo stops; with several cursors, cursors on the same lines are handled once.
- Keys: move Alt+Up/Down; copy Shift+Alt+Up/Down (Linux Ctrl+Shift+Alt); delete line Cmd+Shift+K; insert line below/above Cmd+Enter / Cmd+Shift+Enter; indent/outdent Cmd+] / Cmd+[.

## 9. Indentation guessing

Source: `editor/common/model/indentationGuesser.ts`. Defaults: tabSize 4, insertSpaces true, detectIndentation true.
- Look at the first 10000 lines; skip blank lines. A line with any tab in its indent counts as tabs; else one with **2 or more** spaces counts as spaces.
- `insertSpaces` is decided by the majority; a tie keeps the default.
- For each non-blank line compute the space difference from the previous non-blank line (after the common prefix; mixed remainders score nothing). Skip "alignment" lines (previous line ends with `,` and the indent aligns under text), unless the difference equals the default tab size.
- Only when inserting spaces: pick tabSize among `[2,4,6,8,3,5,7]` by highest count (first wins ties); if 4 wins but 2 occurs at least 2/3 as often, pick 2.

## 10. Viewport rendering

Sources: `editor/common/viewLayout/{linesLayout,viewLayout,viewLineRenderer,viewLinesViewportData}.ts`, `editor/common/viewModel/`, `editor/browser/viewParts/`.
- Only lines intersecting `[scrollTop, scrollTop + height]` are laid out (`getLinesViewportData`); line heights and inserted view zones give each line's offset.
- The view model maps model lines to view lines (wrapping, folding, hidden areas); cursors are kept in both coordinate spaces.
- A line stops rendering after `editor.stopRenderingLineAfter` = 10000 characters.
- Very large files (over 20 MB or 300 000 lines) disable tokenisation and some features (`textModel.ts` `LARGE_FILE_*`); over 50 MB is not synced to workers/extensions.
- The viewport pixel-offset wrap (`bigNumbersDelta`, step 500 000 px) is a browser workaround; CodeRed only needs f64 scroll offsets.

## 11. Decorations

Sources: `editor/common/model/intervalTree.ts`, `textModel.ts` (`deltaDecorations`), `editor/common/model.ts` (`TrackedRangeStickiness`).
- Decorations are ranges in an interval tree with lazy deltas, updated on every edit (`acceptReplace`), so queries cost O(log n + k).
- Stickiness: AlwaysGrowsWhenTypingAtEdges (default), NeverGrows, GrowsOnlyWhenTypingBefore, GrowsOnlyWhenTypingAfter. `forceMoveMarkers` pushes markers at the insertion point.
- Find matches, diagnostics, selection highlights and bracket matches are decorations; cursor commands use tracked ranges to recompute selections.

## 12. Find and replace

Sources: `editor/common/model/textModelSearch.ts`, `editor/contrib/find/browser/{findModel,replacePattern,replaceAllCommand}.ts`.
- Regex is compiled global, Unicode mode; multiline mode only if the pattern can match a newline. Plain non-multiline queries use `indexOf`.
- Whole word means: each side of the match is at the text edge, or a separator/whitespace/`\r`/`\n`, or the match itself starts/ends with one.
- Zero-length matches must advance by one **code point** to avoid looping. `\n` in a query matches CRLF; `\r` never matches.
- Widget: highlights capped at 19999; re-search delayed 240 ms after document edits; next/previous wrap around (option `find.loop`).
- Find options (`editor/contrib/find/browser/{findWidget,findModel,findController}.ts`): `editor.find.findOnType` (default true) searches as the input changes; when off, input changes leave the searched string alone and an unmodified Enter keydown commits the input with `moveCursor=true` before Next Match runs. `editor.find.cursorMoveOnType` (default true) lets a search move to the next match from the decorations' start position; when off it updates matches and counts without moving the selection. `editor.find.closeOnResult` (default false) closes the widget in `matchFindAction` after an explicit next/previous matcher visibly changes the selection, only when the widget was visible and the find input focused; Replace One never closes it.
- Replace: `$n`, `$&`, `\n`, `\t`, case modifiers `\u \U \l \L` in regex mode; optional preserve case. Replace All is one undo step.

## 13. Commands

Source: `platform/commands/common/commands.ts`.
- Registry maps string id to a stack of handlers; the **latest registration wins** and disposing it restores the previous one. Aliases are commands that forward. Arguments can carry type constraints.
- Workbench execution activates extensions listening on `onCommand:<id>` before running (`workbench/services/commands/common/commandService.ts`, not read).

## 14. Keybinding resolution

Sources: `platform/keybinding/common/{keybindingResolver,keybindingsRegistry,abstractKeybindingService}.ts`.
- Default rules are sorted ascending by weight (EditorCore 0, EditorContrib 100, Workbench 200, BuiltinExtension 300, External 400), then command id, then secondary index. User rules are appended after all defaults.
- A user rule `-command` removes matching **default** rules (same keys if given; its `when` must be implied by the default's).
- Lookup is by the first chord; among candidates scan **from last to first** and take the first whose `when` is true. So later and user rules win; there is no "most specific" scoring.
- If the winner has more chords than pressed, enter chord mode. Chord mode ends after 5 s, on focus loss, or on an unmatched key (which is swallowed, with a status message).
- A rule with an empty command unbinds and lets the key through; negative rules never dispatch.

## 15. Context keys

Sources: `platform/contextkey/common/{contextkey,scanner,contextkeys}.ts`, `editor/common/editorContextKeys.ts`.
- `when` grammar: `or := and ('||' and)*`, `and := term ('&&' term)*`, `term := '!' primary | primary`; primaries: `true`, `false`, parentheses, `key`, `== != < <= > >=`, `=~ /regex/flags`, `in`, `not in`.
- Keys are scoped by focus target: child contexts inherit and may shadow parent values. A missing key is falsy.

## 16. Configuration

Sources: `platform/configuration/common/{configurationModels,configurationRegistry}.ts`.
- Merge order, later wins: defaults, application, user (local then remote), workspace, (layout, memory), then folder over workspace. Policy values override the result (policy application not traced in this audit).
- Objects merge key by key; arrays and primitives replace.
- `"[lang]": {...}` overrides are merged over the consolidated value for that language (`ConfigurationModel.override`).
- Each setting has a scope (application, machine, window, resource, language-overridable); a setting out of scope in a file is ignored.
- Format is JSON with comments and trailing commas.

## 17. Save and conflict detection

Sources: `workbench/services/textfile/common/textFileEditorModel.ts`, `platform/files/common/{files,fileService}.ts`.
- On load keep `mtime`, `size`, `etag = mtime.toString(29) + size.toString(31)`, encoding, BOM, EOL.
- Write is refused with `FILE_MODIFIED_SINCE` only if the disk mtime is newer than the loaded mtime **and** `etag(loaded mtime, disk size)` differs from the loaded etag; if the sizes match and the bytes are equal it is allowed (`fileService.validateWriteFile`, about line 520).
- On that error the model enters conflict mode: auto/focus/window-change saves are skipped until an explicit save or a choice (compare, overwrite, revert). Overwrite passes `ETAG_DISABLED`.
- A failed write keeps the document dirty.
- External change on a clean model reloads it; on a dirty model it is left alone and caught at save. A delete marks the model orphaned (verified with `exists` after 100 ms).
- Save pipeline: save participants (format, trim trailing whitespace, final newline), then snapshot write. Saves of one file are serialised.
- Dirty content is backed up (hot exit) with the original mtime/etag so restore keeps conflict detection.

## 18. Extension host RPC

Sources: `workbench/services/extensions/common/{rpcProtocol,extensionHostProtocol,proxyIdentifier}.ts`, `workbench/api/common/extHost.protocol.ts` (not read).
- Separate process; message passing with numeric request ids and numeric proxy ids, method names as strings, JSON arguments with side-band binary buffers.
- Message types: request (with/without cancellation), Acknowledged, Cancel, reply OK (empty, JSON, buffer), reply error.
- Receiver acknowledges every request at once; if nothing is acknowledged for 3 s the host is reported unresponsive.
- Cancellation is a separate message that trips a token on the callee. URIs are transformed for remote.
- The extension API (`vscode.d.ts`) is Node/JavaScript. Running real extensions needs a JavaScript runtime; this is out of reach for a pure Blood process and must be a separate host if attempted.

## Upstream mapping

Blood replacements are namespace directories as planned (the buffer currently lives at `core/src/buffer/`). Status here is a starting point; `docs/compat/features.json` is authoritative. "Known differences" lists intended or observed ones.

| Original (commit 2b340e8) | Responsibility | Blood replacement | Implementation | Tests | Known differences |
|---|---|---|---|---|---|
| `editor/common/model/pieceTreeTextBuffer/*` | text storage, line index | `src/buffer` | in progress (not reviewed) | present in `core/src/buffer/buffer_tests.blood` (not run by this audit) | size-balanced random tree, UTF-8 byte offsets, counts only `\n` |
| `pieceTreeTextBufferBuilder.ts` | BOM, EOL detection/normalisation | `src/buffer`, `src/model/document` | not started | none | TBD |
| `editor/common/model/textModel.ts` | validation, edits, options | `src/model/document` | not started | none | |
| `editor/common/cursor/cursor*.ts`, `core/cursorColumns.ts` | selection, movement | `src/model/cursor`, `src/model/selection` | not started | none | UTF-8 offsets; graphemes may differ |
| `cursor/cursorWordOperations.ts`, `core/wordCharacterClassifier.ts` | word move/delete | `src/model/cursor` | not started | none | no `Intl.Segmenter` |
| `cursor/cursorType*Operations.ts`, `cursorDeleteOperations.ts` | typing, deleting, paste | `src/model/document` | not started | none | |
| `model/editStack.ts`, `platform/undoRedo/*` | undo grouping | `src/model/history` | not started | none | single-document first |
| `contrib/multicursor/*` | Cmd+D etc. | `src/model/selection`, `src/model/search` | not started | none | |
| `contrib/linesOperations/*` | whole lines, letter case, transposing | `core/src/doc/{lines,shape}.blood` | works | `doc_tests.blood`, `shape_tests.blood` | no language indent rules at first |
| `model/indentationGuesser.ts` | indent detection | `src/model/document` | not started | none | |
| `model/textModelSearch.ts`, `contrib/find/*` | find/replace | `core/src/doc/{search,replace}.blood`, `app/src/{finder,look,swap}.blood` | ported | `search_tests`, `finder_tests`, `swap_tests` | regex runs on `pkg/regex`'s PCRE engine |
| `model/intervalTree.ts` | decorations | `src/model` | not started | none | |
| `languages/*`, TextMate | tokenisation | `app/src/highlight.blood`, `app/src/textmate.blood` | works | `textmate_tests.blood` | Blood `pkg/syntax` first; TextMate grammars from extensions for other languages |
| `platform/files/*`, `workbench/services/textfile/*` | save, conflicts, backup | `src/workspace` | not started | none | |
| `platform/commands/*`, `keybinding/*`, `contextkey/*` | commands, keys, when | `src/command` | not started | none | |
| `platform/configuration/*` | settings | `src/workspace` | not started | none | |
| `editor/common/viewLayout/*`, `browser/viewParts/*` | rendering | `src/ui` | not started | none | Blood `pkg/ui`, no DOM |
| `workbench/*` shell | tabs, explorer, panels | `src/app`, `src/ui` | not started | none | |
| `workbench/services/extensions/*` | extension host | none planned yet | not started | none | |

## Zen mode

Sources: `workbench/browser/workbench.zenMode.contribution.ts` and `workbench/browser/layout.ts` (`toggleZenMode`, `getZenModeConfiguration`).

- `zenMode.hideBreadcrumbs` defaults to false. While zen mode is on and the setting is true, breadcrumbs are hidden without changing `breadcrumbs.enabled`; changing the setting while in zen mode takes effect immediately, and leaving restores them.
- `zenMode.restore` defaults to true. A window exited in zen mode restores into it on the next start when true; when false, the layout zen mode put away is restored instead.
- `zenMode.silentNotifications` defaults to true. Entering zen mode with notifications not already silenced turns do-not-disturb on, and leaving turns it off only when zen mode was the one that turned it on. Changing the setting while in zen mode applies at once. CodeRed has no notification severity, so it silences all non-prompt messages rather than only non-errors; questions, key prompts and notification history stay available.

## Explorer auto reveal and copied paths

Sources: `workbench/contrib/files/browser/explorerService.ts`, `views/explorerView.ts`, `common/resources.ts`, `base/common/glob.ts`, `files.contribution.ts`, `browser/fileCommands.ts` and `services/label/common/labelService.ts`.

- `explorer.autoReveal` defaults to true and accepts false or `focusNoScroll` as well. When the explorer is visible and the active editor changes, the file's ancestors open and its row is selected; false does nothing; `focusNoScroll` selects without scrolling. When the explorer becomes visible, the active file is revealed and scrolled into view even under `focusNoScroll`.
- `explorer.autoRevealExclude` defaults to `**/node_modules` and `**/bower_components`, and supports boolean entries, glob patterns and `{ "when": "$(basename).ext" }` sibling checks. Patterns are evaluated against paths below the workspace folder, with absolute patterns also checked against the whole path; matching the file or an ancestor folder keeps it out of auto reveal. CodeRed follows its own glob matcher for these patterns.
- `explorer.copyPathSeparator` and `explorer.copyRelativePathSeparator` default to `auto` (backslash on Windows, slash elsewhere), or force `/` or `\`. They apply to each copied path; multiple paths are joined by the platform's newline.

## Explorer file nesting

Sources: `workbench/contrib/files/common/explorerFileNestingTrie.ts`, `common/explorerModel.ts`, `browser/views/explorerView.ts`, `browser/explorerService.ts` and `files.contribution.ts`.

- `explorer.fileNesting.enabled` defaults to false. When on, files in each directory are grouped by the parent/child patterns; directories stay top-level, nested chains are flattened under their root parent, and real filesystem paths stay in the model. `explorer.fileNesting.expand` defaults to true and opens nests automatically; a user can still fold or unfold a nest.
- `explorer.fileNesting.patterns` defaults to TypeScript/JavaScript companions plus `tsconfig.json` and `package.json` groups. Parent patterns hold one `*`; child patterns are comma-separated and substitute `${capture}`, `${basename}`, `${extname}` and `${dirname}` (and old `$(...)` forms) and may hold one `*`. Cycles propagate no root and self-matches are ignored, as in `ExplorerFileNestingTrie`.
- Keyboard and mouse navigation treat a parent file with nests like a folder for traversal (Right expands, Left folds, Down/Up walk visible rows) while clicking its name or pressing Space/Enter opens the real file; clicking its twisty folds or unfolds without opening. Revealing an active nested file expands its parent even when `expand` is false.

## Search ignore files and quick input

Sources: `workbench/contrib/search/browser/search.common.contribution.ts`, `search.contribution.ts`, `quickTextSearch/textSearchQuickAccess.ts`, `platform/quickinput/browser/quickAccess.ts`, `workbench/services/search/common/queryBuilder.ts`, `node/ripgrepFileSearch.ts`, `ripgrepTextSearchEngine.ts`, `common/ignoreFile.ts`, `workbench/api/common/extHostWorkspace.ts`, `workbench/browser/workbench.contribution.ts` and ripgrep/ignore's ignore precedence (checked with ripgrep 16.0.0 on temporary trees).

- Defaults and scopes: `search.useIgnoreFiles` defaults to true and is resource-scoped; `search.useGlobalIgnoreFiles` and `search.useParentIgnoreFiles` default to false and are resource-scoped, so user, workspace and each folder can differ. `search.useIgnoreFilesInFindFiles` and `search.quickAccess.preserveInput` default to false and have no scope in their registration, which is `ConfigurationScope.WINDOW`: user and workspace (including a single-folder `.vscode/settings.json`) values count, but a workspace folder's `.vscode/settings.json` does not set them in a multi-root workspace. CodeRed reads each folder's settings for the resource-scoped three and the window `Settings` for the other two. The legacy keys `search.experimental.useIgnoreFilesInFindFiles` and `search.experimental.quickAccess.preserveInput` are read when their stable name is absent; upstream migrates the settings files, which CodeRed does not rewrite.
- `search.quickAccess.preserveInput` belongs to Quick Search (the `%` quick access provider), not Quick Open. `TextSearchQuickAccess` returns `DefaultQuickAccessFilterValue.LAST` when true, and `QuickAccessController` remembers the last accepted picker value per provider, restoring it when the provider is opened again without an explicit value; the value is recorded only on accept. Quick Open's equivalent is `workbench.quickOpen.preserveInput` (not implemented). CodeRed has no Quick Search provider, so the setting is stored and scoped but cannot yet restore any input; it is not applied to Quick Open.
- `search.useIgnoreFilesInFindFiles` gates upstream's legacy `workspace.findFiles` extension API. Its default false makes `findFiles` disregard ignore files (`disregardIgnoreFiles: true`) even when `search.useIgnoreFiles` is true; true uses the folder's resource-scoped `search.useIgnoreFiles`. An explicit `exclude: null` is the escape hatch that still returns unfiltered results, and the opt-in itself is read from window configuration (workspace, remote user, user; not folder). CodeRed has no extension host or `workspace.findFiles`; `App.find_files_heeds_ignores` keeps this policy and is tested, but no API calls it yet.
- Search and Quick Open in CodeRed use `search.useIgnoreFiles` first: off disables every ignore source. With it on, `useGlobalIgnoreFiles` adds the global git ignore and `useParentIgnoreFiles` adds ignore files in parent folders (`--no-ignore-parent` in ripgrep also disables a parent repository's `.git/info/exclude`). `.gitignore`, `.ignore` and `.git/info/exclude` are read in each visited folder; parent folders are walked to the filesystem root.
- Ignore precedence follows ripgrep's ignore crate, which is not simply nearest folder: any `.ignore` match (from any folder) beats any `.gitignore` match (from any folder), then `.git/info/exclude`, then the global git ignore. Within one kind the nearer folder wins, and within one file its last matching rule wins, so negations in `.ignore` override `.gitignore` and a local `.gitignore` overrides the global file in either direction. CodeRed gives its layers the same kinds and order.
- The global file is `core.excludesFile` from `GIT_CONFIG_GLOBAL` when set, else the XDG git config (`$XDG_CONFIG_HOME/git/config` or `$HOME/.config/git/config`) followed by `$HOME/.gitconfig` (the home file wins), expanding `~/`; without a configured file it is `$XDG_CONFIG_HOME/git/ignore` or `$HOME/.config/git/ignore`. A configured relative path is not resolved and falls back to the default file. Global patterns are matched relative to each search folder. The home comes from `App.user_home` (and variables from `App.environ`), so tests with neither set cannot see the developer's real git configuration; `App.user_home` is explicit in the new tests. CodeRed reads only `core.excludesFile` from git config, not includes or other config, and does not read `.rgignore`.

## Settings

`docs/SETTINGS.md` is made by `scripts/settings.py` from the configuration registrations under `src/vs/` and from `extensions/git/package.json`. Behaviour of the settings added was read from:

- `editor/common/config/editorOptions.ts`: names, defaults, values and limits of `editor.*`.
- `editor/contrib/currentLineHighlight`, `editor/browser/viewParts/viewCursors`, `editor/contrib/bracketMatching`, `editor/common/viewLayout/viewLayout.ts` and `editor/browser/viewParts/minimap`: the marks of the current line, the cursor, enclosing brackets and scrolling past the end.
- `editor/common/cursor/cursorTypeEditOperations.ts`, `cursorDeleteOperations.ts`, `editor/contrib/comment/browser/lineCommentCommand.ts`, `editor/contrib/clipboard` and `editor/browser/view/viewController.ts`: typing over and deleting closers, comments, copying with nothing selected, pasting to several cursors and the multi-cursor key.
- `editor/contrib/suggest/browser/{suggestModel,suggest,suggestWidget,suggestWidgetRenderer,suggestWidgetStatus,suggestController,suggestCommitCharacters}.ts`, `common/config/editorOptions.ts` and `completionModel.ts`: which kinds are left out, and snippets first or last. `editor.suggest.showDeprecated` (default true, language-overridable) filters completion items tagged deprecated (`CompletionItemTag.Deprecated` = LSP tag 1, advertised through `completionItem.tagSupport`) and draws shown ones faded to 0.66 with a line through the label. `editor.suggest.showIcons` (default true) hides kind icons. `editor.suggest.showInlineDetails` (default true) controls inline detail text. `editor.suggest.showStatusBar` (default false) shows the widget status bar, with the Insert (or Select when nothing is focused) action. CodeRed has no separate details widget, insert/replace ranges or suggestion resolve, so inline details off hides details altogether and the status bar has no Replace or Show More/Less actions.
- `editor.quickSuggestionsDelay` (default 10 ms, minimum 0, maximum 1 << 30, language-overridable) delays automatic quick suggestions; typing another character restarts the wait, the conditions are checked again when it fires, and trigger characters and explicit invoke are immediate. `editor.acceptSuggestionOnCommitCharacter` (default true, language-overridable) makes a focused suggestion with LSP `commitCharacters` accept before the typed text whose last UTF-16 unit matches the first unit of one of them; the suggestion and that typed character share one undo step. The LSP client advertises `completionItem.commitCharactersSupport` and sends completion `context` with `triggerKind` 1 (invoked), 2 (trigger character with `triggerCharacter`) or 3 (incomplete). `editor.suggest.selectionMode` (default `always`, language-overridable; `always`, `never`, `whenTriggerCharacter` or `whenQuickSuggestion`) decides whether an automatically triggered list focuses its first suggestion; explicit invoke always selects one, and an unfocused list is navigated with Down or Up before Enter or Tab accepts. `editor.suggest.reopenOnDelete` (default false, language-overridable) remembers an automatic list that closed because nothing matched any more (the line and text before its last word); Backspace back inside that word reopens it, asking a quick retry when a word remains or the trigger character when only one is left, but Escape, cursor movement, typing past the word, whitespace in between, or turning the setting off stops it. CodeRed uses its single server and word-suggestion fallback on reopen rather than filtering to the original providers.
- `base/common/comparers.ts` and `workbench/contrib/files/browser/views/explorerViewer.ts` (`FileSorter`): the explorer's order.
- `workbench/services/search/common/queryBuilder.ts` (smart case), `workbench/contrib/search/browser/searchCompare.ts` and `searchView.ts`: order and folding of results.
- `base/common/labels.ts` (`template`) and `workbench/browser/parts/titlebar/windowTitle.ts`: `window.title` (including `focusedView`, `activeEditorState`, `activeRepositoryName` and `activeRepositoryBranchName`).
- `workbench/browser/parts/editor/breadcrumbs.ts`, `breadcrumbsControl.ts`, `breadcrumbsModel.ts`, `breadcrumbsPicker.ts` and `documentSymbolsOutline.ts`: breadcrumbs bar, sibling pickers, and `breadcrumbs.*` settings. `breadcrumbs.showInUntitledFiles` (default false) hides untitled files and, when on, shows them with no file path elements, only symbol elements. `breadcrumbs.showEditorType` (default true) shows a dropdown at the right of the bar only when more than one editor can open the resource; it opens a checked menu of editor types. `breadcrumbs.symbolPathSeparator` (default `.`, language-overridable) joins the shown symbol labels when `breadcrumbs.copyPath` copies the symbol path; hidden symbol kinds stop the chain, and copying does not include file path elements.
- `editor/contrib/format/browser/formatActions.ts`: `editor.formatOnPaste` and `editor.formatOnType`.
- `editor/contrib/find/browser/{findWidget,findModel,findController}.ts`: `editor.find.findOnType`, `editor.find.cursorMoveOnType` and `editor.find.closeOnResult` (committing on Enter, moving while typing, and closing after an explicit navigation).
- `editor/contrib/snippet/browser/tabCompletion.ts` and `editor/contrib/dnd/browser/dnd.ts`: `editor.tabCompletion` and `editor.dragAndDrop`.
- `workbench/browser/parts/editor/editorGroupView.ts`: `workbench.editor.limit.*`.
- `workbench/browser/workbench.contribution.ts`, `browser/parts/editor/editor.ts`, `multiEditorTabsControl.ts` and `media/multieditortabscontrol.css`: defaults and limits of the `workbench.editor.*` tab settings; tab widths (`fit` 120 to 400, `shrink` from 80, compact 38), fixed widths held while the pointer closes tabs, wrapping, the scroll bar, wheel switching and what a double click does. `common/editor/editorGroupModel.ts`, `common/editor.ts` (`preventEditorClose`), `editorCommands.ts` and `editorsObserver.ts`: sticky editors, where closing goes, Cmd+W on pinned editors and empty groups, and the limit leaving pinned editors alone. `editorPart.ts`, `editorGroupFinder.ts`, `base/browser/ui/splitview` and `centeredViewLayout.ts`: group sizes after splitting and closing, maximize and expand, `revealIfOpen` and the centred column. `common/editor/untitledTextEditorModel.ts` and `base/common/labels.ts` (`shorten`, with the cases of `labels.test.ts`): names and descriptions of tabs.
- `extensions/git/src/commands.ts`: `git.confirmSync` ("OK, Don't Show Again") and the `git.push`/`git.publish` commands that run an Operation of kind Push.
- `extensions/git/src/statusbar.ts`: `git.enableStatusBarSync` (default true, resource-scoped) omits the Sync status bar command when false and updates on configuration changes. With remotes, the status bar shows the sync command when the branch has an upstream (counts when ahead or behind, just the sync icon when up to date), a publish command when it has a remote but no upstream, and disables the command while checking out, committing, syncing, pushing or pulling; without remotes it shows nothing unless an extension publishes. CodeRed reads `git remote` into `has_remotes` and implements those publish, up-to-date and busy-disabled states; it does not show tooltips or spin the busy icon, and publishing uses its existing origin-only push flow. CodeRed's status bar has no extension remote-source publishers.
- `extensions/git/src/sourceControl.ts`: `git.showCommitInput` (default true, resource-scoped) sets the source control input box's visibility and updates on configuration changes; the commit action button is separate and remains. CodeRed hides the commit message box, keeps its Commit button, and moves keyboard focus to the changes list.
- `extensions/git/src/repository.ts`: `git.showPushSuccessNotification` (default false) shows the information message "Successfully pushed." after a successful operation whose kind is Push and not after a failed one. Sync is OperationKind.Sync even when it pushes, so it does not notify. CodeRed shows this notice after successful explicit pushes and publishes, not after sync's push.
- `extensions/git/package.json`, `src/{commands,repository,git,autofetch,diagnostics,sourceControl,branchProtection,main,postCommitCommands}.ts` and `workbench/contrib/scm/browser/{scm.contribution,scmViewPane,scmInput,quickDiffDecorator,quickDiffModel}.ts`: the order of questions before a commit (`smartCommit`), force push modes, how pull and sync are put together, tag clashes, branch name sanitising and validation, checkout types and order, untracked groups, the count badge, `git status` flags, and the message box and gutter settings. The git extension is off in untrusted folders and `git.path` has machine scope, so CodeRed runs it only when trusted and reads `git.path` from the user's settings alone. `git.confirmCommittedDelete` has no reader in the extension's source, so it was left out.
- `extensions/git/src/repository.ts` (`ResourceCommandResolver`): `git.openDiffOnClick` (default true, resource-scoped) makes a resource's default command open the change diff when true and the regular file when false; `resolveChangeCommand` opens the right-hand file when there is no left side, such as an untracked file. CodeRed's row click, Enter and Space follow the setting (`git.openDiffOnClick`), opening the file instead of the comparison when false; deleted files are reported as deleted rather than opening a missing file.
- `extensions/git/package.json` and `extensions/git/src/commands.ts`: `git.showInlineOpenFileAction` (default true) adds the inline action to merge, index, working tree and untracked resource rows in the Source Control view: `git.openFile2` (Open File) when `git.openDiffOnClick` is true, otherwise `git.openChange` (Open Changes). CodeRed adds `Git: Open File` or `Git: Open Changes` to changed rows in every group accordingly; Open File on a deleted row reports that it was deleted, and the menu keeps both Open Changes and Open File.
- `editor/common/viewLayout/viewLayout.ts` and `editor/browser/viewParts/viewLines`: `editor.padding.*` is part of the content's height and of line positions; with `scrollBeyondLastLine` off the horizontal scroll bar's height counts too unless `editor.scrollbar.ignoreHorizontalScrollbarInContentHeight`. `browser/viewParts/viewCursors`, `lineNumbers` and `glyphMargin`: `editor.cursorHeight`, `editor.renderFinalNewline` (dimmed by default on Linux, at 0.4 alpha) and `editor.glyphMargin`.
- `editor/common/commands/replaceCommand.ts` (`ReplaceOvertypeCommand`), `cursor/cursorTypeOperations.ts`, `cursorPasteOperations` and `contrib/toggleOvertype`: overtype is one mode for all editors, replaces no further than the line's end, and applies to paste by `editor.overtypeOnPaste`.
- `cursor/cursorAtomicMoveOperations.ts` (its test cases are ours), `cursorColumnSelection`, `cursorDeleteOperations.ts`, `commands/shiftCommand.ts`, `core/misc/indentation.ts` and `model/textModel.ts`: `editor.stickyTabStops`, `useTabStops`, `trimWhitespaceOnDelete` and `indentSize`, which indentation detection overrides and language servers are sent as `tabSize`. `cursor/cursor.ts`: `editor.multiCursorLimit` keeps the first cursors.
- `contrib/folding` (`indentRangeProvider.ts` and the "Limit by indent" test, ported): `editor.foldingMaximumRegions`, `foldingHighlight` and `unfoldOnClickAfterEndOfLine`.
- `contrib/selectionHighlighting` and `contrib/wordHighlighter`: `editor.selectionHighlightMaxLength` (0 for no limit) and `occurrencesHighlightDelay`. `common/model/monospaceLineBreaksComputer.ts`: `editor.wordBreak` `keepAll` and `editor.wrapOnEscapedLineFeeds`. `base/browser/ui/scrollbar`: `editor.scrollbar.scrollByPage` and the bar sizes.

- Debugging, files and problems: `debug.contribution.ts` and `files.contribution.ts` for defaults, ranges and scopes; `debugTaskRunner.ts` (the three answers after a failed preLaunchTask, in its words), `debugService.ts` and `debugUtils.ts` (`saveBeforeStart`, what opens and closes with a session), `debugLifecycle.ts` (`confirmOnExit`), `repl.ts` and `common/replModel.ts` (collapsing and the line limit), `filesConfigurationService.ts` `isReadonly` (include, then exclude overriding permissions; permissions only when asked), `textFileSaveErrorHandler.ts` (Overwrite for a locked file), `fileActions.ts` `deleteFiles` (the order and words of the questions with and without the Trash), `modelService.ts` (20 MB of closed files' history, restored only for the same text), `abstractFileDialogService.ts` `preferredHome` (`files.dialog.defaultPath`, user settings only) and `markersView.ts` `revealMarkers`. Not taken up: `debug.allowBreakpointsEverywhere`, `inlineValues`, `autoExpandLazyVariables`, `showSubSessionsInToolBar`, `closeReadonlyTabsOnEnd`, `terminal.clearBeforeReusing`, `console.acceptSuggestionOnEnter` and `historySuggestions`, `files.autoGuessEncoding` and `candidateGuessEncodings`, `problems.defaultViewMode`.

## Notebooks

Read at commit 2b340e8, and the nbformat 4 documentation and schema from nbformat.readthedocs.io.

| Taken | From |
|---|---|
| Which fields a cell and an output have, sorted keys, indentation kept, texts split into lines, ids only from 4.5, language from `metadata.language_info` | `extensions/ipynb/src/{serializers,deserializers,notebookSerializer,helper,constants,common}.ts` |
| Split at the cursors (a point at a line's end moves to the next line), join, move, copy | `contrib/notebook/browser/controller/cellOperations.ts` |
| Command ids, titles and keys of editing, inserting, joining, moving, running | `controller/{editActions,insertCellActions,cellCommands,executeActions,coreActions,layoutActions}.ts`, `cellOutputActions.ts`, `contrib/navigation/arrow.ts`, `contrib/clipboard/notebookClipboard.ts` |
| "Cell 1 of 3" in the status bar | `contrib/editorStatusBar/editorStatusBar.ts` |
| The question before deleting a running cell | `controller/editActions.ts` |
| 30 lines of a text output | `notebook.contribution.ts` (`notebook.output.textLineLimit`) |

Not upstream's: the editor keeps the file's own text as the document and splices it, so there is one undo list, and what a run puts out is a step in it. "Jupyter: Restart Kernel" is the Jupyter extension's command, which was not read. Upstream's tests were not ported.

## Testing

From `workbench/contrib/testing`:

- States and rollup priority (`statePriority`): `Unset < Skipped < Passed < Queued < Failed < Errored < Running`.
- Progress wording (`getTestProgressText`) never rounds up to 100% when any test failed, and durations follow `formatDuration` (`1.2ms`, `42ms`, `2.3s`).
- Tree sorting (`TreeSorter`): by duration or status when chosen, then by file line, then name. Single-folder paths collapse and a single project root is elided.
- Filter syntax: plain words, `!word` exclusions (later word wins), `@failed`, `@executed`, and `@doc`.
- Commands and chords: `testing.runAll` (`Cmd+; A` / `Ctrl+; A`), `testing.runCurrentFile` (`Cmd+; F`), `testing.runAtCursor` (`Cmd+; C`), `testing.reRunFailTests` (`Cmd+; E`), `testing.reRunLastRun` (`Cmd+; L`), `testing.cancelRun` (`Cmd+; Cmd+X`), `testing.refreshTests` (`Cmd+; Cmd+R`), `testing.showMostRecentOutput` (`Cmd+; Cmd+O`), `testing.openOutputPeek` (`Cmd+; M`), plus `workbench.view.testing.focus` and `workbench.panel.testResults.view.focus`.
- Settings: `testing.saveBeforeTest`, `testing.automaticallyOpenResults` (and `testing.openTesting`), `testing.gutterEnabled`, `testing.showAllMessages`, `testing.countBadge`, `testing.defaultGutterClickAction`.

Not upstream's: CodeRed ships built-in runners (Python `unittest`/`pytest`, Rust `cargo test`, Go `go test -json`, Vitest, Jest, Blood `blood test`) instead of extension test controllers. Discovery and execution stay off in untrusted folders, wait until Testing is opened or a test command is used, and kill child process groups on cancel or untrust. Debugging individual tests is omitted because `app/src/debug.blood` launches only explicit `launch.json` configurations.

## Upstream tests to port

Paths relative to `src/vs/editor/`. Porting these copies MIT code: keep the notice (see `THIRD_PARTY_NOTICES.md`). Convert columns from UTF-16 to bytes for non-ASCII cases.

**Piece tree** `test/common/model/pieceTreeTextBuffer/pieceTreeTextBuffer.test.ts` (88 tests): inserts/deletes `:215`; random `\r` bugs `:429,:457,:487,:518,:547`; line prefix sums `:578`; offset to position `:831`; get text in range `:859`; CRLF `:1054` (delete CR in CRLF `:1057,:1068`); CRLF line starts `:1294` (`:1297,:1305`); random chunk bugs `:1516,:1534,:1557,:1576`; random chunks `:1668,:1705`; buffer API `:1742`; search cache `:1838`; snapshot immutability `:2001,:2023,:2045`; chunk-based search `:2067`.

**Model and edits** `test/common/model/textModel.test.ts`: guess indentation `:241`; validatePosition `:779`; surrogates `:810,:839`; NaN `:855`; floats `:869,:884`; validateRange surrogates `:893,:923`. `editableTextModel.test.ts` (62 tests): applyEdits `:109`, CRLF normalisation `:1123`.

**Cursor** `test/browser/controller/cursor.test.ts` (209 tests): movement `:190-:352`, `:537`; undo after EOL change `:1557`; unicode undo `:1576`; empty selections on stack `:1597`; backspace `:1836,:2742,:2760`; multi-cursor paste `:1894,:1971`; auto-whitespace `:3038-:3244`; Enter `:3479-:3913`; **undo stops suite `:5986`**: delete-left/typing `:6027`, delete-left/right `:6063`, delete-right/typing `:6103`, delete-right/left `:6136`, space `:6174`, typing plus EOL `:6204`, multi-cursor undo `:6230`, consecutive spaces `:6253`, single space `:6287`; paste `:6384-:6438`. Also `cursorMoveCommand.test.ts` (55 tests).

**Word operations** `contrib/wordOperations/test/browser/wordOperations.test.ts`: cursorWordLeft `:119-:259`; word start/end left `:275-:327`; word right `:341-:497`; accessibility `:512,:526`; deleteWordLeft/Right `:540-:700`; start/end variants and line-boundary bugs `:716-:874`; deleteInsideWord `:892-:1018`.

**Multi-cursor** `contrib/multicursor/test/browser/multicursor.test.ts`: insert below on last line `:72`; multiline and CRLF Cmd+D `:154,:237`; touching ranges `:188`; collapsed/non-collapsed starts `:299-:434`; case insensitive `:463`.

**Find** `contrib/find/test/browser/findModel.test.ts`: incremental `:91`; next/prev `:356-:789`; `^ $ .*` `:838-:1224`; replace `:1276-:1556`; selectAll `:1647,:1689`; lookahead and captures `:1773-:2044`; preserve case `:2075`; looping `:2215,:2295`. `test/common/model/textModelSearch.test.ts`: basic `:77-:157`; multiline `:174-:326`; whole word `:343,:360`; CRLF `:559,:582`; zero-length `:780,:799`. `replacePattern.test.ts` (8 tests).

**Lines** `contrib/linesOperations/test/browser/moveLinesCommand.test.ts` (16), `copyLinesCommand.test.ts` (10). **Columns** `test/common/core/cursorColumns.test.ts` (5).

**Line operations** `contrib/linesOperations/test/browser/linesOperations.test.ts` and `contrib/wordPartOperations/test/browser/wordPartOperations.test.ts`: ported in `core/src/doc/shape_tests.blood`.

## Not verified

No upstream test or code was executed. `commandService.ts`, `extHost.protocol.ts`, the view renderer internals, configuration policy application and hot-exit restore were not read in detail. `coreCommands.ts` line numbers and behaviour come from grep and partial reading.
