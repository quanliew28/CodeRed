# Next steps

For 0.5, expand profile management beyond the command line, support SVG and font assets for file icons and close the remaining settings gaps. Snippets need several cursors, nesting one inside another, and those that language servers send. TextMate grammars need injections, and themes need finer colours than the twelve there are.

1. **By hand, in the window:** Cmd+O, Cmd+K Cmd+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer, copying files between the explorer and Finder.
2. **Accessibility.** Use it with VoiceOver on. What it's told is in `app/src/speech.blood`; look there first if something is silent or said twice.

Known problems:

- Debugging supports one configuration at a time and requires a standard I/O adapter. Test live adapters on Linux and Windows.

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- A shortcut on a shifted symbol, such as `shift+/`, isn't found when typed without Cmd, Option or Control.
- Changes by other programs are found by asking Git every few seconds, not by watching files.
- The terminal has no splits, no links to click and no search, always uses the editor's font, and starts afresh with CodeRed.
- Tasks: no `${input:...}`, `${config:...}` or `${command:...}`, nothing runs by itself when a folder opens, task types that come from extensions are refused. Test PowerShell and cmd quoting in real Windows shells.
- What a task found stays on its line while the text around it changes, until the task runs again.
- Discarding many new files moves them to the Trash one at a time and holds up the window meanwhile.
- One language server per language; changing the setting needs a restart.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Quick Open reads the whole folder each time and holds up the window while it does.
- Renaming opens every file it changes in a tab. Servers that move files while renaming are refused.
- Code actions can't make, move or delete files, and have no light bulb.
- Shortcut conditions support membership in a subset of configuration collections.
