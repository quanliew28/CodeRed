# Roadmap

The end goal is a drop-in replacement for VS Code on macOS, Linux and Windows: your settings, keys, themes and extensions carry over.

- **0.2, done.** Restoring unsaved text and tabs, completion, creating, renaming and deleting files, search across files, VS Code's settings and shortcuts, Linux builds.
- **0.3, done.** `.gitignore`, word wrap, folding, screen reader support, an icon and menus on the Mac, rename, references, formatting, a list of all problems.
- **0.4, developer preview.** Git status, commits and diffs, the terminal, tasks and debugging over standard input and output.
- **0.5, under way.** Profiles (including `.code-profile` export and import), basic JSON themes, file icon themes, snippets with linked stops, choices and variables, TextMate grammars, keymaps, Settings Sync through a local folder or Git, and an optional Open VSX installer work. The 0.5 target includes all 543 settings listed under “Not yet” in `docs/SETTINGS.md` at commit `98e836e`. Run `python3 scripts/check-settings-05.py --list` with that commit available after regenerating the inventory. Partial support and removed entries remain open. Verify behavior against upstream and record tests in the compatibility matrix before counting a setting as complete. Built-in grammar tests cover every language with an upstream grammar.
- **Agents panel, before 1.0. A first version works.** Talk to coding agents you already have, such as Claude Code or Codex, beside your code: read and approve what they want to run, and see their edits as diffs before they're kept. They run as programs of their own, only in folders you trust. CodeRed itself stays off the network.
- **Notebooks. A first version works.** `.ipynb` files are shown and edited as cells, and Python cells run in trusted folders.
- **Remote-SSH. A first version works.** Hosts come from `~/.ssh/config` including bounded `Include` files. A remote folder opens in the explorer, files edit locally and save back over the user's own `ssh` process by writing a temp file and moving it into place, and conflicts ask first. `Remote-SSH: Close Remote Connection` respects unsaved files, terminals spawn `ssh -t`, `${remoteName}` fills `window.title` and the accent status badge says `SSH: <host>`. Tried only against a local fake `ssh` helper, not a real host.
- **0.6 to 1.0.** Testing, the rest of remote work and settings sync (accounts and VS Code's sync service are out of scope; CodeRed stays off the network). Extensions that run code: VS Code's own extension host, on Bun, has a first version for formatters, linters and language features; side panels, web pages, debuggers and drawing in the editor come next.

## Platforms

All three systems count the same: 1.0 isn't done until each has the same features and passes the same tests.

- **macOS.** In use on Apple silicon. To do: signed downloads, Intel Macs.
- **Linux.** Builds and passes every test, on x86-64 and ARM. To do: work in real X11 and Wayland windows, input methods, screen readers, packages.
- **Windows.** The executable builds and runs `--version` with the pinned desktop fix. Core, protocol and app tests pass. Next are native window testing, the Recycle Bin and an installer.

## Extensions

Microsoft's Marketplace and some of its extensions are licensed for its own products only, so extensions will come from Open VSX.
