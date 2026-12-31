# Next steps

1. **By hand, in the window:** Cmd+O, Cmd+Shift+O and Cmd+Shift+S panels, a Japanese or Chinese input method, selecting by dragging, trackpad scrolling, full screen, rust-analyzer.
2. **Completion.** `Session.completion` works and is tested. Needed: ask while typing and on Ctrl+Space, a list at the caret drawn like `paint_tip`, and `.Choices` handled in `App.listen`.
3. **Accessibility.** Find out what the toolkit can expose for a view that paints itself. Start with the text, the selection and the focused field.
4. **Unsaved text after a crash.** Write changed documents to `CODERED_HOME` while idle and offer them at the next start.
5. **Search across files**, off the window's loop.

Known problems:

- Once, in a scripted run of the real window, nothing after the first save arrived. Six repeats of the same steps passed. The cause isn't known; if keys or saves ever go missing, start here.
- A shortcut on a shifted symbol, such as `shift+/`, isn't found when typed without Cmd, Option or Control.
- A `keybindings.json` that can't be read is ignored without a word.
- One language server per language; changing the setting needs a restart.
- Underlines stay where they were until the server answers an edit.
- Words such as `all` are coloured as keywords in Blood even when they're names.
- Quick Open reads the whole folder each time and holds up the window while it does.
- Settings that aren't supported are ignored without a word.
- `when` conditions using `=~`, `in`, `<` or `>` never hold.
