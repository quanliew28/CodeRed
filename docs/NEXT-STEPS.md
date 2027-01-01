# Next steps

For 0.5, close the remaining settings gaps. Only files coloured by an extension's grammar get a theme's finer colours; grammars for the built-in languages, which extensions would also inject into, are next.

The agents panel has a first version, tried only with fake agents. Next: run real ones, on all three systems; end what an agent started along with it (wrappers such as `npx`); keep conversations; attachments, slash commands and modes; copy from the conversation.

Notebooks have a first version (`notebooks.*` in `docs/compat/features.json`). Next: run cells on a real ipykernel on all three systems; try a large real notebook by hand in the window, with pictures scrolling; then Find in notebooks, selecting several cells, a kernel picker, and suggestions in cells.

1. **By hand, in the window:** Cmd+O, Cmd+K Cmd+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer, copying files between the explorer and Finder.
2. **Accessibility.** Use it with VoiceOver on. What it's told is in `app/src/speech.blood`; look there first if something is silent or said twice.

Known problems:

- Debugging supports one configuration at a time and requires a standard I/O adapter. Test live adapters on Linux and Windows.

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- A shortcut on a shifted symbol, such as `shift+/`, isn't found when typed without Cmd, Option or Control.
- The terminal has no splits, no links to click and no search, always uses the editor's font, and starts afresh with CodeRed.
- Tasks: no `${input:...}`, `${config:...}` or `${command:...}`, nothing runs by itself when a folder opens, task types that come from extensions are refused. Test PowerShell and cmd quoting in real Windows shells.
- What a task found stays on its line while the text around it changes, until the task runs again.
- Discarding many new files moves them to the Trash one at a time and holds up the window meanwhile.
- Switching profiles doesn't restart language servers that run already, and a window without a folder forgets its profile. A profile's folder can't be shared with the default one, as VS Code allows part by part.
- One language server per language; changing the setting needs a restart.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Renaming opens every file it changes in a tab. Servers that move files while renaming are refused.
- The menu bar on Linux and Windows was only seen in pictures without a window.
- Signing for other Macs needs an Apple Developer ID certificate.
