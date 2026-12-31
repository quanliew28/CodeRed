# Progress

1 January 2027. Phase: 0.4.0 developer preview.

| Phase | State |
|---|---|
| 0-1 Toolchain, upstream audits | Done |
| 2 Repository and commands | Done |
| 3-6 Buffer, document, editing | Done, 47 tests |
| 7 Files and folders | Done |
| 8 Window | Works; readable by screen readers on a Mac, input methods untried by hand |
| 9 Workbench | Works, with word wrap and folding, and a menu bar on the Mac |
| 10 Colours | 12 languages asked for, and more; no custom colours |
| 11 Measurements | Done for CodeRed; no other editor measured |
| 12 Language servers | Completion, problems, hover, definition, references, rename and formatting work with clangd; other servers untried |
| 13 Git | Status, staging, commits, branches, push, pull, change marks and side-by-side comparison work |
| 14 Terminal | Works with zsh and sh on the Mac and sh on Linux |
| 15 Tasks | `tasks.json` and package.json scripts run in the terminal, and their problems are listed and marked |
| 16 Debugging | Launch configurations, breakpoints, variables, evaluation and stepping work with Xcode's lldb-dap on macOS |

In the packaged Mac app, F9 and F5 stopped a C program at line 2. The accessibility tree exposed the local variable and both source frames. Quitting while paused left neither the program nor the adapter running.

Tests on macOS and Linux Docker passed with 47 in `core`, 7 in `lsp`, 4 in `dap` and 88 in `app`. The live debugger test skips systems without a detected adapter.

Tried in the real window: opening, typing with accents and Japanese, saving, closing a tab with changes, Quick Open, two-step shortcuts, copy, cut, paste, undo, redo. **Not tried there:** the open and save panels, a real input method, dragging, scrolling, full screen. The problems panel was, with clangd, and the terminal, with zsh.

Two independent reviews found 11 bugs, all fixed. Ten have a test; the colouring of `/*/` in CSS doesn't.
