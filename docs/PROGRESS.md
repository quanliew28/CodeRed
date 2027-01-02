# Progress

2 January 2027. Phase: 0.5.1 developer preview.

| Phase | State |
|---|---|
| 0-1 Toolchain, upstream audits | Done |
| 2 Repository and commands | Done |
| 3-6 Buffer, document, editing | Done, 78 tests |
| 7 Files and folders | Done |
| 8 Window | Works; readable by screen readers on a Mac, input methods untried by hand |
| 9 Workbench | Works, with word wrap and folding, and a menu bar on the Mac |
| 10 Colours | Built-in syntax colours, local JSON themes and a subset of workbench colour overrides |
| 11 Measurements | Done for CodeRed; no other editor measured |
| 12 Language servers | Completion, problems, hover, definition, references, rename and formatting work with clangd; other servers untried |
| 13 Git | Status, staging, commits, branches, push, pull, change marks and side-by-side comparison work |
| 14 Terminal | Works with zsh and sh on the Mac and sh on Linux |
| 15 Tasks | `tasks.json` and package.json scripts run in the terminal, and their problems are listed and marked |
| 16 Debugging | Launch configurations, breakpoints, variables, evaluation and stepping work with Xcode's lldb-dap on macOS |

424 of the 495 settings 0.5 is measured by work fully; 48 more don't apply. The suites have 1,202 tests. Linux has a `.deb`, an `.rpm` and an AppImage, the Mac a `.dmg`, and CI publishes them when the version changes. On Linux CI also works in a real window: it types, saves, copies, pastes, undoes and uses the command palette.

In the packaged Mac app, F9 and F5 stopped a C program at line 2. The accessibility tree exposed the local variable and both source frames. Quitting while paused left neither the program nor the adapter running.

Work toward 0.5 includes profiles that are switched, copied, renamed and deleted in the window and remembered by folder, configurable line numbers, JSON themes, `files.associations`, snippets with linked stops, choices, variables and transforms, and TextMate grammars that match VS Code's tokenizer on 19 languages. Lines can be sorted, joined, reversed and stripped of duplicates, letter case changed seven ways, and cursor moves taken back. Indentation guides, rulers, marks for blanks and text like what's selected are drawn; the cases come from upstream's own tests. The optional installer fetched Tokyo Night 1.1.2 from Open VSX into a temporary profile and the Mac build rendered its colours.

Mac and Docker Linux runs passed 92 core, 12 LSP, 4 DAP and 236 app tests. The live debugger test skips systems without a detected adapter. Five offline tests cover the separate installer.

Windows CI built the executable and ran `--version` with the pinned desktop package. Run 53039688509 passed every core, protocol and app test there. The window itself is still untried on Windows.

Tried in the real window: opening, typing with accents and Japanese, saving, closing a tab with changes, Quick Open, two-step shortcuts, copy, cut, paste, undo, redo. **Not tried there:** the open and save panels, a real input method, dragging, scrolling, full screen. The problems panel was, with clangd, and the terminal, with zsh.

Two independent reviews found 11 bugs, all fixed. Ten have a test; the colouring of `/*/` in CSS doesn't.
