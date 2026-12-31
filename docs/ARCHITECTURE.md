# Architecture

The workbench depends on these packages:

```
core   text, documents, cursors, undo, search        no permissions
lsp    language server protocol                      may start processes
dap    debug adapter protocol                        may start processes
menubar native Mac menus                             platform bindings
app    workbench, painting, files, window            files, environment, clock, processes; no network
```

## One turn of the loop

`App.window` in `main.blood` repeats:

1. `tick`: what's due by now, such as the caret, changed files, a slice of colouring, news from servers.
2. `serve`: what `App` asked of the system through its `wants` queue: clipboard, dialogs, fonts.
3. `paint`, only if something set `stale`: lays out the whole window as a display list.
4. Wait for input, or until `nap` says something is due.

An idle window therefore draws nothing and uses no measurable CPU. With a language server running it looks for answers every half second.

## Why a display list

`App.paint` fills a `Canvas` with rectangles, text and clickable areas, in plain data. The window replays it; tests read it and click on it. So the tests exercise the same code as the window, including hit testing, without needing one. The idea is Vein's (`VEIN-AUDIT.md`).

## Data

`App` owns `files`, each with one `Doc`. A `Group` is a row of tabs, and a tab is a file's id with its own scroll position. Two tabs can show one document, and then share its cursors.

Closing, quitting and opening another folder all go through `Leaving`, which asks about each unsaved file in turn. "Don't Save" is only remembered until everything really closes, so cancelling halfway loses nothing.

`session.blood` writes unsaved text and the tabs to `sessions/` in the settings folder a second after a change. Each running CodeRed holds a lock; whatever has no live owner is taken over at the next start, and deleted only once the new owner has written it again. Quitting therefore doesn't ask, unless `files.hotExit` is `off`.

Files are saved through `file.blood`: links are followed, a changed or read-only file is refused, and the new contents are written beside the old and moved into place.
