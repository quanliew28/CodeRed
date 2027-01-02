# Next steps

For 0.5, 424 of 495 settings work fully (`python3 scripts/check-settings-05.py --list` has the rest, `docs/SETTINGS.md` what each lacks). About 20 wait for something Blood 0.0.30 doesn't offer, such as font variations or the shape of a pointer. Built-in languages (other than Blood, Kotlin and TOML, which have no upstream grammar) now use VS Code's TextMate grammars, with extension overrides and injections.

Extensions run on VS Code's own extension host (`extensions.*` in `docs/compat/features.json`), with a view to find them, drawing in the text, side panels, webviews (`createWebviewPanel` and `registerWebviewViewProvider`), turning them off globally or for one workspace, their commands in the command palette, their pick lists and input boxes, their status bar items, and a bundled ripgrep for extensions that look for VS Code's. Next: custom editors, debug adapters and terminals from extensions, and trying real AI webview extensions in the window.

The agents panel has process-group cleanup, saved and resumable conversations, modes, config options and slash commands, file and selection attachments, selecting, copying and inserting code blocks, and screen reader descriptions, all tried only with fake agents. Next: run real ones, on all three systems.

Notebooks now have Find and Replace across cells, Go to Line (`:` / `cell:line`), word-based and snippet suggestions in cells, multi-cell selection with Shift/Cmd and acting on the selection, a kernel picker (settings, PATH, conda and trusted virtualenvs) and per-cell run times with ✓/✗ status marks (`notebooks.*` in `docs/compat/features.json`). Next: run cells on a real ipykernel on Linux and Windows (done once on macOS); try a large real notebook by hand in the window, with pictures scrolling; then language-server completions, hover and problems in cells, folding, outline and notebook diff.

Testing (`testing.*` in `docs/compat/features.json`) has built-in runners for Python (`unittest`/`pytest`), Rust (`cargo test`), Go (`go test -json`), Vitest, Jest and Blood, plus test debugging integration (`debug_tests` with active breakpoints and `launch.json` `"purpose": ["debug-test"]` support), line coverage (LCOV, Go coverprofile, Python/Istanbul JSON, green/red editor gutter & line marks, Test Explorer/Results summaries and visibility toggle), and continuous test runs (watch mode on save and file-watcher events in trusted workspaces). Next: verify real `pytest`, `go`, `vitest` and `jest` projects, plus Linux and Windows runs (verified so far with real `python3` unittest + coverage, `blood test`, `cargo test`, and a fake DAP adapter for test debugging on macOS).

Profiles export and import `.code-profile` files (settings, shortcuts, snippets, tasks, UI state/`globalState`, and extension manifests), include per-part toggles and a Profiles editor (`Profiles: Manage Profiles`), remember a bare window's last profile, and restart language servers on switch. Settings Sync (`workbench.userDataSync` in `docs/compat/features.json`) merges `settings.json`, `keybindings.json`, `snippets/`, `tasks.json`, `globalState.json`, and `extensions.json` manifests through a local sync folder (iCloud Drive, Dropbox, Syncthing or similar), optionally using Git in that folder via `errand`, with ignored settings, per-platform shortcuts, per-part sync toggles, machine tracking, conflict backups, and a Synced Data editor (`Settings Sync: Show Synced Data`). Next: try it with real cloud folders and a remote Git host on all three systems.

Remote-SSH (`platform.remote.ssh` in `docs/compat/features.json`) has hosts from `~/.ssh/config` with bounded includes, `Remote-SSH: Connect to Host...` and `Remote-SSH: Close Remote Connection` with unsaved-file prompts, non-blocking remote explorer listing, create/rename/delete (with permanent delete confirmation), Quick Open, folder search (`rg` with `grep` fallback), open/edit/atomic save with conflict questions via `errand`, `ssh -t` terminals, the `SSH: <host>` status badge, `${remoteName}` in `window.title` and screen reader labels. Tests use a local fake `ssh` helper (`app/src/remote_tests.blood`). Next: try a real host on macOS, Linux and Windows, verify the PowerShell fake ssh helper on Windows, and add remote Git, language servers, debugging and notebooks.

1. **By hand, in the window:** Cmd+O, Cmd+K Cmd+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer, copying files between the explorer and Finder.
2. **Accessibility.** Use it with VoiceOver on. What it's told is in `app/src/speech.blood`; look there first if something is silent or said twice.

Known problems:

- Debugging supports several sessions at once and `compounds` from `launch.json`, tried with fake adapters; it requires a standard I/O adapter and shows the active session's call stack. Test live adapters on Linux and Windows.

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- After a restart terminal tabs and what they showed come back, with new shells in them; what was running doesn't. Splits follow the shell's folder only when it reports it with OSC 7, and the profile list has the system's built-in shells plus those in settings.
- Tasks: `${command:...}` and `command` inputs are refused, and so are task types that come from extensions. Test PowerShell and cmd quoting in real Windows shells.
- Discarding many new files moves them to the Trash one at a time and holds up the window meanwhile.
- A profile's folder can't be shared with the default one, as VS Code allows part by part.
- Settings Sync changes only what differs in each file, so comments stay, but a change of comments alone isn't synced. Git pull uses `--ff-only` and Git failures are reported rather than retried.
- One language server per language.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Renaming opens every file it changes in a tab. Servers that move files while renaming are refused.
- The menu bar on Linux and Windows was only seen in pictures without a window.
- Signing for other Macs needs an Apple Developer ID certificate.
