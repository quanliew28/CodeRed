# Working on CodeRed

Blood 0.0.30, pinned in `workspace.blood`. `scripts/dev` lists every command; it finds Blood in `~/.blood/bin`.

| Do | Run | Takes |
|---|---|---|
| Type-check everything | `scripts/dev check` | 3 s |
| Core and protocol tests | `scripts/dev unit` | 10 s |
| Workbench tests on real files | `scripts/dev integration` | 15 s |
| One test | `blood test app --release -k 'find and replace'` | |
| Every test on Linux, in Docker | `scripts/dev linux` | 1 min |
| Measure | `scripts/dev bench`, with nothing else running | 40 s |
| Loading, beside VS Code, on a Mac | `scripts/dev race`, hands off | 2 min |
| See a state without a window | `build/codered --shot out.png --keys "cmd+f =word" FILE` | 1 s |

`--keys` presses keys in order; `=word` types text. `--size 1100x700` and `--settle MS` (for language servers) help; `--then KEYS` presses more halfway through that. Set `CODERED_HOME` to an empty folder so your own settings stay out of it.

## Where things are

- `core/` text buffer, documents, cursors, undo, search. No files, no windows, no permissions.
- `core/src/doc/rows.blood` which rows lines take once wrapped or folded; `app/src/view.blood` keeps them for each editor. Positions on screen go through `Doc.place` and `Doc.at_place`, never through line numbers. Rows needn't be a line high (`Rows.heights`): between rows and pixels go through `App.row_y` and `App.y_row`, never by multiplying by the line height.
- `core/src/doc/order.blood` names in upstream's order, for the explorer.
- `core/src/doc/habits.blood` what Enter and typing do to indentation, by language; `habits_table.blood` is made by `scripts/habits.py`, not by hand.
- `lsp/` the language server protocol as plain data (`session.blood`) and the process (`server.blood`).
- `core/src/notebook/` an .ipynb file as plain data; changes are splices of its own text, so what isn't changed stays byte for byte.
- `app/src/notebook.blood` the notebook editor: the file's `Doc` holds the JSON and is read-only to everything else; each cell has a `Doc` of its own, and its edits go into the file's. `notebook_paint.blood` draws it, `notebook_output.blood` makes outputs safe to draw.
- `app/src/kernel.blood` running cells; `kernel_helper.blood` the Python program between us and the kernel.
- `dap/` the debug adapter protocol and child process. `app/src/debug.blood` handles launch configurations, breakpoints, session state, console and debugger views. Check folder trust before starting any adapter.
- `acp/` the Agent Client Protocol as plain data (`session.blood`) and the agent's process (`agent.blood`).
- `app/` the workbench. `app.blood` state and commands, `input.blood` keys and mouse, `paint.blood` layout and drawing, `canvas.blood` the display list, `main.blood` the window's loop, `file.blood` loading and saving, `servers.blood` language servers, `symbols.blood` Go to Symbol, `hints.blood` parameter hints, `actions.blood` code actions, `bulb.blood` the light bulb for them, `saves.blood` what runs before a file is written, `refactor.blood` their renames and formatting, `dock.blood` the panel below the text.
- `app/src/explorer.blood` naming, deleting and the right-click menus; `carry.blood` several files at once: choosing, copying, moving, dragging; `deeds.blood` undoing all that, and names that are taken.
- `core/src/encoding/` text that isn't UTF-8; `tables.blood` is made by `scripts/encodings.py`, not by hand. `app/src/encodings.blood` choosing one.
- `app/src/pages.blood` pages that are tabs without a file (`File.page`): never dirty, nothing to save: Settings with `useModal` off, Welcome, and the page for a binary or very large file. `pref_toc.blood` the settings editor's table of contents.
- `app/src/pref_menu.blood` the menu of a row in the settings editor, and Commonly Used. A message that says something failed goes through `App.say_error`, which do-not-disturb lets through.
- `app/src/widths.blood` characters off the grid of columns: the window measures what painting notes (`App.want_widths`, `take_widths`), and `core/src/doc/advances.blood` counts places and wraps by them, as plain data, in units of `Advances.unit` to a column.
- `app/src/lifts.blood` lines a token theme's `lineHeight` makes taller or shorter and those its `fontSize` sizes, noted as they're coloured.
- `app/src/around.blood` what's drawn around the text: guides, rulers, marks for blanks, matching text.
- `app/src/ruler.blood` marks for the whole file beside the scroll bar, and the waves under problems.
- `app/src/minimap.blood` the file in small: laid out as upstream's `MinimapLayout`, coloured between frames by the window's loop.
- `app/src/breadcrumbs.blood` the folders, file and symbols above each editor and the lists beside them; `App.crumbs_h(g)` is the room they take, below the tabs.
- `app/src/tab_ring.blood` Tab round the parts of the window (`editor.tabFocusMode`) and the ring; `a.cell_w(g)` is a column's width in group `g`, not `a.cell`.
- `app/src/editor_limit.blood` closing the editor used longest ago, by `workbench.editor.limit`.
- `app/src/text_drag.blood` dragging selected text, by `editor.dragAndDrop`.
- `app/src/tab_complete.blood` what Tab completes, by `editor.tabCompletion`.
- `app/src/format_as.blood` formatting what was just pasted or typed.
- `app/src/paste_as.blood` the ways to paste and drop (`editor.pasteAs.*`, `editor.dropIntoEditor.*`): the offers, Paste As, and the button that changes what was put in.
- `app/src/sticky.blood` the lines kept above the text, from a server's symbols or the folds; `App.show_at` keeps the cursor clear of them.
- `app/src/grid.blood` editors beside and below each other: `App.grid` is the tree, `App.groups` its leaves in order. Each tab has its own cursors, which wait in `Doc.asides`: whatever brings another tab or group to the front calls `App.to_group` or `App.take_view`.
- `app/src/peek.blood` references and definitions among the lines: empty rows (`Rows.pad`) under a line, painted over. Its line is an aside of the document under the number `PEEK`. `peek_code.blood` the cursor and editing in the code it shows, which is the open file itself.
- `app/src/zen.blood` zen mode, the centred layout, which parts of the window show (`a.activity_w()`, `a.tabs_h()`), the marks for problems in the explorer, and control characters.
- `app/src/meaning.blood` colours by what a server says names mean: `Meant` of each file moves along with edits, `App.meanings` is what the theme and settings say of them, and `App.dyed` puts them under the brackets' colours.
- `app/src/skins.blood` the palette of each part of the window, from the theme's names for it: a painter starts with `a.skin(.Side)`, not `a.theme`. `palette.blood` reads themes and those they include.
- `app/src/profiles.blood` profiles: `App.home` is the profile's folder, for settings and what goes with them; windows, sessions, trust and recent folders go in `App.shared()`. A window without a folder keeps its last profile in `profiles/last`, and switching restarts language servers. `profile_parts.blood` keeps per-profile and sync part toggles, UI state (`globalState`), and extension manifests; `profiles_page.blood` is the Profiles editor (`File.page = "profiles"`).
- `app/src/sync.blood` profiles' `.code-profile` export and import (settings, shortcuts, snippets, tasks, UI state/`globalState`, and an extension manifest list; no extension code runs), and Settings Sync: a local folder or a Git repository there through `errand`, three-way merges of settings, shortcuts, snippets, tasks, UI state and extension manifests, ignored settings, per-platform shortcuts, conflict backups, synced machines, and the window pickers; `sync_page.blood` is the Synced Data editor (`File.page = "sync"`); `sync_tests.blood` tests them. `sync_text.blood` puts a merge into a file without touching the rest of it.
- `app/src/file_icons.blood` icon themes: which icon a name gets, and drawing it. Painting only notes a picture's place (`Canvas.picture`); `fetch_art` in `main.blood` draws and uploads those without one.
- `app/src/themes.blood` choosing colours and icons; `App.try_look` puts on what the list has lit.
- `app/src/viewers.blood` the Markdown preview and the picture preview: pages whose state is `App.viewers`. Nothing is fetched; a Markdown file's pictures must be inside an open folder.
- `app/src/term_editor.blood` terminals as editor tabs: a page stands for a `Term` with `in_editor`; the panel's code uses `App.panel_term`, and `App.term_outer` says where the active one is drawn.
- `app/src/split_settings.blood` the split settings editor: a tab of the user's file with `Tab.beside` naming the defaults, drawn as the other side of a split tab. `scripts/settings_unread.py` makes `settings_unread.blood`, upstream's settings we don't act on.
- `app/src/activity_views.blood` views taken off the activity bar and `activityBar.autoHide`.
- `app/src/picture_compare.blood` two pictures side by side, for a changed picture.
- `app/src/md_blocks.blood` the preview's headings, GitHub alerts and tables.
- `app/src/term_restore.blood` terminal tabs after a restart: their text, and no shell until Enter.
- `app/src/zoom.blood` the window's zoom: `App.w` and every place are in our own points, and only `main.blood` multiplies by `a.scale`. Also `App.set_setting`, which changes settings.json and keeps its comments.
- `app/src/textmate.blood` grammars, matched as vscode-textmate does it, injections too; `scopes.blood` scope names, their stacks and selectors; `builtin.blood` and `grammars_table.blood` (made by `scripts/grammars.py`) built-in grammars from VS Code; `needed.blood` literal pre-filters for grammar patterns. `token_theme.blood` what `tokenColors` make of a stack: `App.dress` paints it, under meanings and brackets. `faces.blood` bold and italic; `main.blood` registers the faces.
- `app/src/tint.blood` bracket colours, worked out with the text's own in `highlight.blood`.
- `app/src/hover.blood` the box for the word pointed at: when it asks, shows and goes; `prose.blood` the Markdown in it.
- `app/src/doc_links.blood` the links a language server finds (`textDocument/documentLink`); `links.blood` the addresses written in the text.
- `app/src/token_kinds.blood` what's a comment, string or regular expression, exact over the whole file for a key or click; never call `settle_kinds` from a frame.
- `app/src/finder.blood` the find box; `look.blood` searching the folder, `swap.blood` replacing in it and showing what that will do, and `unswap.blood` undoing it. An expression runs on PCRE in `core/src/doc/search.blood`, with the other engine only to find where to try.
- `app/src/quick.blood` Quick Open: reading the folder and ranking in slices; `rank.blood` how well a name fits, which has to agree with upstream's fuzzyScorer.ts.
- `app/src/errand.blood` runs programs to their end without holding up the window; `git.blood` what Git says and the commands on it; `scm.blood` its panel and the marks beside lines; `git_settings.blood` most `git.*` and `scm.*` settings; `compare.blood` two texts side by side; `tasks.blood` tasks.json, running it and reading problems from what it prints; `terminal.blood` the terminal: screens are data in `App`, the shells belong to the window's loop; `term_settings.blood` its settings and profiles, `term_find.blood` find in it, `term_links.blood` what can be clicked; `task_asks.blood` a task's inputs and running on folder open; `trust.blood` whether a folder may have programs run on it.
- `app/src/file_dialog.blood` the desktop's file dialogs on Linux, through `kdialog` or `zenity`, when the window library can't open one; `browse.blood` is our own list, for when neither is there.
- `app/src/askpass.blood` Git's questions for a name, password or passphrase: Git runs a script, which runs us again with `--askpass`, which asks the window over a private socket (`App.pass`, `run_desk`). An answer is never saved, logged or written to a file. Not on Windows. `ai_credit.blood` the line for an agent's part in a commit.
- `app/src/remote.blood` Remote-SSH: hosts from `~/.ssh/config` and bounded includes, connect/close commands with unsaved-file prompts, non-blocking remote explorer listing, create/rename/delete (with permanent delete confirmation), Quick Open, folder search (`rg` with `grep` fallback), and open/edit/atomic save with conflict questions via `errand` over the user's own `ssh` process, `ssh -t` terminals, the `SSH: <host>` status badge, `${remoteName}` and screen reader labels. `App.ssh_command` replaces `ssh` in tests; `app/src/remote_tests.blood` drives it with a fake helper (POSIX `/bin/sh`, Windows PowerShell).
- `app/src/output.blood` the Output panel's channels (`App.log`) and messages: `App.say` is kept in the list behind the bell, `App.say_brief` isn't.
- `app/src/cli.blood` the command line and handing files to a window that's open; each window is a process, and they leave each other files in `windows/` in the settings folder.
- `app/src/scm_many.blood` several repositories listed one under the other, each with its box and button; `scm_repo_state.blood` what each keeps while the panel is about another, and the unfinished messages.
- `app/src/look_ahead.blood` the folder search's files read on several threads by the window's loop; it's why the app has `.Scheduler`.
- `app/src/space.blood` several folders in one window: `App.space` is the workspace file, `App.folders` what it lists. Ask `a.roots()`, `a.root_of(path)`, `a.inside(path)`, `a.base_root()` and `a.format_of(i)`; `a.root` alone is only the first folder.
- `app/src/watching.blood` changes on disk as they happen: the window's loop holds the watcher, `App.heard` takes what it says and `App.heed` acts on it.
- `app/src/settings.blood` the layers of settings; a new one also goes in `PER_LANGUAGE` or `OVERALL`, or it's reported as unused. `settingsSync.ignoredSettings`, `settingsSync.keybindingsPerPlatform` and `codered.settingsSync.path` are read there too. `docs/SETTINGS.md` lists upstream's beside ours: make it again with `scripts/settings.py`. `glob.blood` patterns, `import.blood` VS Code's settings.
- `app/src/settings_ui.blood` the settings editor, default settings and shortcuts; `settings_catalog.blood` is made by `scripts/settings_catalog.py`, not by hand: run it after adding a setting. `shell_start.blood` what a window starts with and the secondary side bar, `shell_parts.blood` the title bar's buttons, `trusted_links.blood` trusted domains; their settings are in `shell_settings.blood`.
- `app/src/title.blood` what the window is called: `window.title`.
- `exthost/` extensions that run code: VS Code's extension host, bundled for Bun by `scripts/exthost.sh`; `src/bridge.ts` speaks the language server protocol to us and VS Code's RPC to the host, `src/ripgrep.ts` exposes bundled `rg` (from `@vscode/ripgrep-universal`, with system `rg` fallback) under `vscode.env.appRoot` and `@vscode/ripgrep` / `vscode-ripgrep` / `@vscode/ripgrep-universal`, `src/market.ts` installs from Open VSX. Tests: `bun exthost/test/market.test.ts`, `bun exthost/test/bridge.test.ts OUT EXTENSIONS`; `test/try.ts` runs one extension on one file.
- `exthost/src/decorations.ts` turns what extensions draw in the text from web styles into plain looks; `app/src/adorn.blood` keeps those by file (`File.adorned`), moves them with edits and paints them. Words among the text are ghosts (`ghost.blood`).
- `app/src/extension_host.blood` the bridge as one more server, of language `"*"` (`App.server_for` chooses); `extension_shop.blood` installing, and its lists in the command palette; `extension_view.blood` the Extensions view, whose clicks go by the rows last painted (`ware.shown`), with what's installed over what's featured; `ware_page.blood` an extension's page, `ware_icons.blood` the icons. The featured list, icons and READMEs are fetched by `market.ts` into `extension-cache/` in `App.shared()`, only once the view or a page is open. Extension code runs only with `codered.extensions.runCode` in the person's own settings, and `App.trusted()`.
- `exthost/src/views.ts` extensions' side panels: the trees, `when` conditions, menus and icon fonts (WOFF2 is unpacked for us); it sends plain rows. `lsp/src/homes.blood` those as data, `app/src/ext_homes.blood` painting them and sending back what's pressed, and our own commands when an extension asks for one. Panels are places 6 and up in `activity_views.blood`, which also has the button for those that don't fit.
- `exthost/src/webviews.ts` extension webviews (`createWebviewPanel` and `registerWebviewViewProvider`): parses HTML (with an isolated `node:vm` DOM + `acquireVsCodeApi()` runtime when `enableScripts` is on), enforces `localResourceRoots` and CSP, and sends plain structured blocks (`lsp/src/webviews.blood`). `app/src/ext_webviews.blood` renders `WebviewPanel` editor tabs (`File.page = "webview:<handle>"`) and `WebviewView` sidebar panels onto `Canvas` and sends interactions and state back.
- `exthost/src/asks.ts` extensions' pick lists and input boxes; `app/src/ext_asks.blood` shows them in the palette's box, sends back what's typed and chosen, and puts extensions' commands in the command palette. `app/src/ext_status.blood` shows extensions' status bar items (`codered/status`), sorted by priority and alignment, with codicons, theme colours, tooltips and click commands.
- `app/src/extension_off.blood` extensions turned off but still installed: globally in `extensions/.disabled.json`, and per-workspace in `work_store.blood` (`extensions_off`). Whatever reads installed extensions asks `ext_is_off` (including the bridge via `initializationOptions.disabled`).
- `app/src/textmate.blood` grammars from extensions, `oniguruma.blood` their expressions in our engine's terms, `snippet_text.blood` and `snippets.blood` snippets.
- `app/src/agents.blood` the Chat view's agent: settings, starting and stopping, what it may read and write, what it changed; `agents_paint.blood` paints it and describes it to screen readers; `chats.blood` saves, lists, reopens and deletes conversations; `chat_menus.blood` mode/config menus and slash/`#` completions; `attach.blood` file and selection attachments; `chat_copy.blood` selecting and copying from the conversation and copying/inserting code blocks. Only `pump_chat` has the process. Check `App.trusted()` before starting one.
- `app/src/testing.blood` test tree, filter, counts, coverage parsing (`FileCoverage`, LCOV/JSON/Go coverprofile) and plain-data state; `testing_run.blood` discovery, process queue (`pump_tests` in `main.blood`), cancellation, test debugging launch (`debug_tests` -> `start_debug_config` in `debug.blood`), coverage runs and continuous test runs (watch mode on save/watcher events); `testing_view.blood` commands, keys, clicks and speech; `testing_paint.blood` Test Explorer sidebar, editor test & green/red coverage gutter/line marks, inline failure messages and Test Results dock tab; `runner.blood`, `runner_scan.blood` and `runner_{python,python_helper,cargo,go,js,blood}.blood` built-in test runners. Check `App.trusted()` before discovering, running, watching or debugging anything.
- `app/src/tabbar.blood` laying out, painting and scrolling tabs; `pinned.blood` pinned editors and which one comes forward after a close; `arrange.blood` sizes of groups and where closed editors were; `tab_settings.blood` their settings. A group can have no tabs when `workbench.editor.closeEmptyGroups` is off, so check before using `tabs[at]`.
- `app/src/work_files.blood` read-only files, overwriting locked ones, and undo that outlives a tab: a file nobody shows goes through `App.drop_file`. `work_settings.blood` the settings for it and for debugging.
- Rows are painted from `a.past_rows(g)`, the scroll position less `editor.padding.top`, never from `tab.top` alone. A font size that comes from a setting goes in `App.types_used`, or its widths are only guessed.
- `app/src/ghost.blood` what stands between a line's characters without being in the file: `inlay.blood` a server's hints, `swatches.blood` colour squares, and the suggestion preview. Anything that turns an offset into a place on a row adds `a.ghosts_before(..)`.
- `app/src/lang_settings.blood` the language features' settings; `lens.blood` code lenses, `links.blood` addresses in the text, `linked.blood` ranges typed in together, `highlights.blood` a server's occurrences, `code_menu.blood` groups and extras in the code action menu, `suggest_score.blood` and `suggest_memory.blood` how suggestions rank and which is picked, `rename_preview.blood`.
- `app/src/editor_motion.blood` what glides in the editor, `lists.blood` how every list scrolls, clicks and folds, `list_find.blood` typing and finding in the explorer, `find_deep.blood` what find reads from closed folders, `find_lists.blood` find in the other lists, `list_marks.blood` several rows of search results, Problems and breakpoints, `history_keys.blood` the keys in the Timeline and the graph. Fonts from settings have numbers, `FACE_*`, which must all differ.
- `app/src/git_repos.blood` several repositories in a window; `git_refs.blood` checkout lists and branch names, `git_commit.blood` messages, the button and stashes, `git_blame.blood`, `git_timeline.blood`, `scm_graph.blood`, `scm_tree.blood`, `git_warn.blood`, `git_extras.blood` working sets and the change behind a mark.
- `app/src/history.blood` local history: copies of saved files in `history/` in the settings folder, readable by their owner only.
- `app/src/explorer_views.blood` compact folders and Open Editors; `search_views.blood` the tree of results and links to follow, `search_editor.blood`, `quick_text.blood` Quick Search, `picking.blood` what Quick Open and the palette remember, `problem_table.blood`.
- `app/src/system_look.blood` what the system is set to look like, asked of its own programs by full path; `chrome_settings.blood` settings of the window and its looks, `window_place.blood` where windows go and when they close, `command_center.blood` the box in the title bar, `alt_focus.blood` Alt and the painted menus, `sashes.blood` the lines dragged to size things and the shadows, `severity.blood` which messages are errors.
- `app/src/editor_types.blood` which editor opens a file, and the question before a very large or binary one; `editor_prefs.blood` the settings for it and its neighbours. `editor_actions.blood` a group's buttons and locked groups, `tab_drag.blood` dragging tabs, `view_state.blood` where each editor was, `nav_history.blood` Go Back and Go Forward, `crumb_scroll.blood` breadcrumbs that don't fit, `empty_hint.blood` what an empty file says.
- `app/src/language_pick.blood` choosing or detecting a file's language, `language_guess.blood` the guess; `token_kinds.blood` comment, string or expression, as upstream sorts tokens. `core/src/encoding/guess.blood` guessing an encoding.
- `app/src/debug_points.blood` triggered and inline breakpoints, `debug_inline.blood` values after lines, `debug_console.blood` its suggestions and filter, `debug_extra.blood` the rest of debugging's settings.
- After adding a setting, run `python3 -I scripts/settings_catalog.py UPSTREAM` as well as `scripts/settings.py`, or the settings editor won't list it.
- `app/src/modern_ui.blood` upstream's Modern UI look, off unless `workbench.experimental.modernUI` is on: `a.modern()` asks, `a.head_h()` is the height of a view's title row, not `TABS_H`. With it off nothing may look different.
- `app/src/commit_wait.blood` `git commit` kept waiting while its message is written; `git_artifacts.blood` branches, stashes, tags and worktrees under a repository; `graph_refs.blood` which refs the graph is of; `multi_diff.blood` a commit's files in one tab; `merge_view.blood` the merge editor's marks and joint scrolling; `scm_tree_memory.blood` what of the repositories' tree is open; `junction.blood` links to folders on Windows.
- `app/src/work_store.blood` what's remembered for each folder or workspace. Anything with a person's text in it goes in a folder made by `private_dir` in `session.blood`, which only they can open.
- `app/src/product_icons.blood` product icon themes; `term_looks.blood` a terminal's colour and icon; `language_history.blood` which languages guessing leans towards; `look_notebook.blood` searching closed notebooks by cell; `locale_dates.blood` dates by locale, by hand; `emoji_table.blood` is made by `scripts/emojis.py`.
- `scripts/window-test.sh` works in a real window on Linux, on a display nobody sees; CI runs it on every build. "random use" in `app_tests.blood` presses anything at all: when it fails, replay what it prints, as the bug is almost always real.
- `menubar/` the Mac's menu bar and mouse pointer, the only native code of our own; what's in the menus is `app/src/menubar.blood`. Elsewhere the same menus are painted in the window; `a.bar_here` turns that on in a test.
- `assets/icon.svg` the icon. After a change, make `icon.png` from it with `sips -s format png`.
- `scripts/screenshots.sh PROGRAM` takes the README's and the website's pictures again, with a made-up project and person; run it after the window's looks change, and look at each picture.
- `scripts/publish.sh` releases: CI runs it on `main`, and a version that isn't out yet is published at once, for everyone. So change the version (`app/package.blood`, `app/src/main.blood`, `scripts/Info.plist`) only when its release has been agreed to, with notes in `docs/releases/vX.Y.Z.md`.
- `probes/` a separate package that proves what the compiler can do.

## Rules

- `core` never learns about files or windows. `App` never touches the window: it queues a `Want`.
- Every edit goes through `Doc.apply`, or undo breaks.
- Anything that can throw away text needs a test that it asks first.
- Paint only what's in view, and never lex a whole file in a frame.
- `app` has no `.Net` permission. Keep it so.
- Nothing from a workspace may run a program. Git and servers can be made to, so they ask `App.trusted()` first.
- Upstream behaviour is copied from its source, not from memory: `docs/UPSTREAM-AUDIT.md`.
- Update `docs/compat/features.json` with evidence, then regenerate the matrix.

## Blood, as learned here

- No imports. `namespace a.b` at the top; names in the same namespace are just there.
- Parameters borrow. `mut` and `move` are written at the call too, except for `mut` on a method's receiver.
- `priv fn T.f` is private to its file; `priv fn f` to its namespace.
- Arithmetic and indexing are checked and stop the program. Subtract only what you know is smaller.
- A closure that captures can only be passed on directly, not stored.
- `copy` and `clone` are taken as method names. `Clone` is automatic.
- `[..]` is a fixed array unless the type says `Vec<T>`.
- A struct literal in an `if` needs parentheses: `if x == (Focus.In { field: .Find }) {`.
- Something `linear`, such as a child process, must be ended on every path or it won't compile.
- In a regex, `\<` and `\>` mean word edges, so don't escape blindly.
- A letter without Cmd, Option or Control reaches the app only as `.Text`, never as `.Key`. `--keys` does the same.
- On a Mac the window's buttons lie over what we paint, so the layout starts at `a.title_h()`.
- The window needs `tabbed: true`, or the system's Close item takes Cmd+W.

- Shortcuts are written for the Mac in `command.blood`; `away_keys` has where Linux and Windows differ. Tests name the Mac's keys and `here_key` translates.
- Icons off the Mac are our own strokes in `icons.blood`.

State of things: `docs/PROGRESS.md`. What to do next: `docs/NEXT-STEPS.md`.
