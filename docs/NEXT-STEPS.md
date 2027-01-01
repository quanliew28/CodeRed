# Next steps

For 0.5, close the remaining settings gaps. Built-in languages (other than Blood, Kotlin and TOML, which have no upstream grammar) now use VS Code's TextMate grammars, with extension overrides and injections.

The agents panel has process-group cleanup, saved and resumable conversations, modes, config options and slash commands, file and selection attachments, selecting, copying and inserting code blocks, and screen reader descriptions, all tried only with fake agents. Next: run real ones, on all three systems.

Notebooks now have Find across cells, multi-cell selection with Shift/Cmd and acting on the selection, a kernel picker (settings, PATH, conda and trusted virtualenvs) and per-cell run times with ✓/✗ status marks (`notebooks.*` in `docs/compat/features.json`). Next: run cells on a real ipykernel on Linux and Windows (done once on macOS); try a large real notebook by hand in the window, with pictures scrolling; then suggestions in cells, Replace and Go to Line.

Testing has a first version (`testing.*` in `docs/compat/features.json`) with built-in runners for Python (`unittest`/`pytest`), Rust (`cargo test`), Go (`go test -json`), Vitest, Jest and Blood. Next: verify real `pytest`, `go`, `vitest` and `jest` projects, plus Linux and Windows runs (verified so far with real `python3` unittest, `blood test` and `cargo test` on macOS); then test debugging integration, coverage, and continuous test runs.

Remote-SSH has a first version (`platform.remote.ssh` in `docs/compat/features.json`): hosts from `~/.ssh/config` with bounded includes, `Remote-SSH: Connect to Host...` and `Remote-SSH: Close Remote Connection` with unsaved-file prompts, a remote explorer listing, open/edit/atomic save with conflict questions, `ssh -t` terminals, the `SSH: <host>` status badge, `${remoteName}` in `window.title` and screen reader labels. Tests use a local fake `ssh` helper (`app/src/remote_tests.blood`). Next: try a real host on macOS, Linux and Windows, verify the PowerShell fake ssh helper on Windows, make remote listing and saving non-blocking, and add remote Quick Open, create/rename/delete, search, Git, language servers, debugging and notebooks.

1. **By hand, in the window:** Cmd+O, Cmd+K Cmd+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer, copying files between the explorer and Finder.
2. **Accessibility.** Use it with VoiceOver on. What it's told is in `app/src/speech.blood`; look there first if something is silent or said twice.

Known problems:

- Debugging supports one configuration at a time and requires a standard I/O adapter. Test live adapters on Linux and Windows.

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- A shortcut on a shifted symbol, such as `shift+/`, isn't found when typed without Cmd, Option or Control.
- The terminal starts afresh with CodeRed; shells don't come back after a restart. Splits follow the shell's folder only when it reports it with OSC 7, and the profile list has the system's built-in shells plus those in settings.
- Tasks: `${command:...}` and `command` inputs are refused, and so are task types that come from extensions. Test PowerShell and cmd quoting in real Windows shells.
- Discarding many new files moves them to the Trash one at a time and holds up the window meanwhile.
- Switching profiles doesn't restart language servers that run already, and a window without a folder forgets its profile. A profile's folder can't be shared with the default one, as VS Code allows part by part.
- One language server per language; changing the setting needs a restart.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Renaming opens every file it changes in a tab. Servers that move files while renaming are refused.
- The menu bar on Linux and Windows was only seen in pictures without a window.
- Signing for other Macs needs an Apple Developer ID certificate.
