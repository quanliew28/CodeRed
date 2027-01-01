# Next steps

For 0.5, support SVG and font assets for file icons and close the remaining settings gaps. TextMate grammars need injections, and text needs more than its eight kinds of colour.

The agents panel comes before 1.0. Start with upstream's `src/vs/workbench/contrib/chat` and which protocol the agents speak over standard input and output. They need `App.trusted()`, and their edits go through `Doc.apply`.

1. **By hand, in the window:** Cmd+O, Cmd+K Cmd+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer, copying files between the explorer and Finder.
2. **Accessibility.** Use it with VoiceOver on. What it's told is in `app/src/speech.blood`; look there first if something is silent or said twice.

Known problems:

- Debugging supports one configuration at a time and requires a standard I/O adapter. Test live adapters on Linux and Windows.

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- A shortcut on a shifted symbol, such as `shift+/`, isn't found when typed without Cmd, Option or Control.
- The terminal starts afresh with CodeRed. A split starts where its neighbour started, panes can't be resized, and there is no command to choose a profile.
- Tasks: `${command:...}` and `command` inputs are refused, and so are task types that come from extensions. Test PowerShell and cmd quoting in real Windows shells.
- Discarding many new files moves them to the Trash one at a time and holds up the window meanwhile.
- Switching profiles doesn't restart language servers that run already, and a window without a folder forgets its profile. A profile's folder can't be shared with the default one, as VS Code allows part by part.
- One language server per language; changing the setting needs a restart.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Renaming opens every file it changes in a tab. Servers that move files while renaming are refused.
- The menu bar on Linux and Windows was only seen in pictures without a window.
- Signing for other Macs needs an Apple Developer ID certificate.
