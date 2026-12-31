# Roadmap

The end goal is a drop-in replacement for VS Code: your settings, keys, themes and extensions carry over.

Done, as a developer preview on macOS: toolchain and upstream audits, text engine, files, window, workbench, colours, measurements, and the start of language servers.

1. **Finish 0.1.** Accessibility, a list for completions, menus, creating and renaming files, an icon.
2. **Everyday editing.** Word wrap, folding, search across files, restoring tabs and unsaved text after a crash, `.gitignore`.
3. **Languages.** Rename, references, formatting, a problems list, changes sent in parts.
4. **Around the code.** Git status and diffs, a terminal, tasks, debugging.
5. **Other systems.** Linux, then Windows. The toolkit supports them; CodeRed has never been built there.
6. **Extensions.** Themes, snippets and grammars first, since they're data. Running VS Code extensions needs a JavaScript host, which would have to be optional, separate and confined. The goal needs it; how it's confined and shipped is still to be decided. Microsoft's Marketplace and some of its extensions are licensed for its own products only, so extensions would come from Open VSX.
