# Roadmap

The end goal is a drop-in replacement for VS Code on macOS, Linux and Windows: your settings, keys, themes and extensions carry over.

- **0.2, done.** Restoring unsaved text and tabs, completion, creating, renaming and deleting files, search across files, VS Code's settings and shortcuts, Linux builds.
- **0.3, done.** `.gitignore`, word wrap, folding, screen reader support, an icon and menus on the Mac, rename, references, formatting, a list of all problems.
- **0.4, under way.** Git status, commits and diffs, the terminal, and tasks are done. Next: debugging.
- **0.5.** Every setting of VS Code for a feature we have, profiles; themes, icon themes, snippets and grammars; installing from Open VSX.
- **0.6 to 1.0.** VS Code extensions in a separate, confined and optional JavaScript host, then notebooks, testing, remote work and settings sync.

## Platforms

All three systems count the same: 1.0 isn't done until each has the same features and passes the same tests.

- **macOS.** In use on Apple silicon. To do: signed downloads, Intel Macs.
- **Linux.** Builds and passes every test, on x86-64 and ARM. To do: work in real X11 and Wayland windows, input methods, screen readers, packages.
- **Windows.** Waits for a Blood release with a fix that's already made. To do after that: build, shells and tasks the Windows way, the Recycle Bin, an installer.

## Extensions

Microsoft's Marketplace and some of its extensions are licensed for its own products only, so extensions will come from Open VSX.
