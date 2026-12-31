# Progress

31 December 2026. Phase: 0.2.0 developer preview, with the language server foundation begun.

| Phase | State |
|---|---|
| 0-1 Toolchain, upstream audits | Done |
| 2 Repository and commands | Done |
| 3-6 Buffer, document, editing | Done, 46 tests |
| 7 Files and folders | Done |
| 8 Window | Works; readable by screen readers on a Mac, input methods untried by hand |
| 9 Workbench | Works, with word wrap and folding; menus are the toolkit's own |
| 10 Colours | 12 languages asked for, and more; no custom colours |
| 11 Measurements | Done for CodeRed; no other editor measured |
| 12 Language servers | Completion, problems, hover and definition work with clangd |

Tests: 46 in `core`, 6 in `lsp`, 59 in `app`. All pass.

Tried in the real window: opening, typing with accents and Japanese, saving, closing a tab with changes, Quick Open, two-step shortcuts, copy, cut, paste, undo, redo. **Not tried there:** the open and save panels, a real input method, dragging, scrolling, full screen, language servers.

Two independent reviews found 11 bugs, all fixed. Ten have a test; the colouring of `/*/` in CSS doesn't.
