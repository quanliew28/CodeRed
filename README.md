<div align="center">

<img alt="" src="assets/icon.png" width="128">

# CodeRed

**Written in Blood. Built for Code.**

A native, cross-platform code editor that works the way VS Code does, written in [Blood](https://github.com/anomalyco/blood).<br>
No Electron, no browser engine, no JavaScript. For macOS and Linux, with Windows on the way. The Mac program is 5.3 MB.

[![Listed on blood.so](https://blood.so/badges/quanliew28--codered.svg)](https://blood.so/project/quanliew28--codered/?utm_source=github&utm_medium=badge)
[![CodeRed on BloodBuilds](https://bloodbuilds.com/badge/codered.svg)](https://bloodbuilds.com/tools/codered?ref=badge)
<a href="LICENSE"><img alt="License: MIT" src="assets/badges/license.svg"></a>
<a href="docs/PROGRESS.md"><img alt="Status: developer preview" src="assets/badges/status.svg"></a>
<br>
<a href="#platforms"><img alt="macOS: works" src="assets/badges/macos.svg"></a>
<a href="#platforms"><img alt="Linux: early" src="assets/badges/linux.svg"></a>
<a href="#platforms"><img alt="Windows: in progress" src="assets/badges/windows.svg"></a>

<a href="https://quanliew28.github.io/CodeRed/"><img alt="Website" src="assets/badges/website.svg"></a>
<a href="#build-and-run"><img alt="Build it" src="assets/badges/build-it.svg"></a>
<a href="docs/COMPATIBILITY-MATRIX.md"><img alt="What works" src="assets/badges/what-works.svg"></a>
<a href="docs/ROADMAP.md"><img alt="Roadmap" src="assets/badges/roadmap.svg"></a>
<a href="https://github.com/quanliew28/CodeRed/issues/new"><img alt="Report a bug" src="assets/badges/report-a-bug.svg"></a>

![The editor, with a problem found by a language server](docs/images/servers.png)

</div>

> [!NOTE]
> This is a developer preview (0.5.2). The goal is a drop-in replacement for VS Code on macOS, Linux and Windows. Today you can edit, search, build, debug and commit with it. Themes, snippets and grammars from extensions work, and formatters and linters such as Prettier and ESLint are beginning to, once you allow extension code to run.
>
> **[Download it](https://github.com/quanliew28/CodeRed/releases)** for macOS on Apple silicon or Linux. The page says what each system needs.

## Platforms

One codebase, with VS Code's own default keys for each system.

| | Now | Before 1.0 |
|---|---|---|
| **macOS** | Works on Apple silicon, with a native menu bar | Signed downloads, Intel Macs |
| **Linux** | `.deb`, `.rpm` and AppImage; passes the same tests, and CI types, saves and copies in a real window. One person has run it on a real desktop (KDE Plasma on Wayland) | Tried on real desktops |
| **Windows** | Builds and passes the same tests in CI; nobody has worked in a real window yet | Tried on real desktops, packages |

## What works

**Profiles** each have their own settings, shortcuts, tasks, snippets, themes and extensions. The command palette can switch, create, copy, rename and delete them, and open a window with one. A folder comes back with the profile it was last opened with. From a terminal, `codered --profile "Work" PATH` uses a profile and creates it if needed. `window.newWindowProfile` names the one for new windows. Folder trust, recent files and unsaved text belong to all profiles.

- Tabs, up to four editors side by side, a file explorer that creates, renames, copies, moves and deletes to the Trash and can undo it, Quick Open (`name:12` goes to a line) and a command palette
- Several folders in one window, from VS Code's `.code-workspace` files or by adding them
- Multiple cursors, moving and copying lines, comments, bracket pairs, full undo and redo
- Word wrap, and folding by indentation and region comments
- Find and replace with case, whole word and regular expressions, in a file or through the folder, where you see each change beforehand and can undo it all
- VS Code's colour themes, tried on as you go through the list (Cmd+K Cmd+T), for the window as well as the text, with matches, problems and changes marked beside the scroll bar
- Colours for Blood, Rust, C, C++, Python, JavaScript, TypeScript, JSON, Markdown, Shell, HTML, CSS and others
- Suggestions while you type, problems, documentation and errors when you point at a word, definitions, references, renaming and formatting (also on save) from language servers you choose
- Git: what changed, staging, commits, branches, push and pull, marks beside changed lines, and each change side by side with what it was
- Tasks from your `.vscode/tasks.json` and package.json scripts, with their errors listed and marked in the text
- A terminal: your own shell in the panel, several at once, with colours, scrolling back, selecting and programs that use the mouse
- Saving that replaces a file only once the new contents are safely written, notices when another program changed it, and asks before anything is lost
- VS Code's names and default keys for the commands it has, and its `keybindings.json`, with two-step keys and `when`
- Unsaved text and open tabs that come back at the next start, after a crash too
- A menu bar: the system's on the Mac, in the window on Linux and Windows
- Names for screen readers, on the Mac so far
- More than four hundred of VS Code's settings, for all files, one folder or one language, among them auto save, clean-up on save and hidden files
- **Import Settings and Shortcuts from VS Code** in the command palette, which also lists what CodeRed can't use yet

CodeRed has no network code of its own, and the compiler would refuse any: the app's package doesn't have that permission. Git reaches a server only when you push, pull, fetch or sync.

The first time you open a folder, CodeRed asks whether you trust it. Until you say yes, Git, language servers, tasks, debuggers and the terminal stay off there, because a folder's own files can make them run programs.

**Debugging** works with a trusted folder and a `.vscode/launch.json` configuration. F9 toggles a breakpoint and F5 starts or continues. Inspect variables and the call stack in Run and Debug. Tested with Xcode's `lldb-dap` on macOS. Only adapters over standard input and output are supported.

**Typing** follows `editor.autoClosingBrackets`, `editor.autoClosingQuotes`, `editor.autoSurround`, `editor.autoIndent` and `editor.trimAutoWhitespace`, also per language. Enter and closing brackets indent by the language's own rules, as VS Code has them, and comments like `/**` go on.

**Appearance** uses `window.zoomLevel` and `window.zoomPerWindow`, `editor.lineNumbers` (`on`, `off`, `relative` or `interval`), `editor.lineNumbersMinChars`, `editor.rulers`, `editor.renderWhitespace`, `editor.guides.indentation`, `editor.selectionHighlight`, `editor.occurrencesHighlight`, `editor.find.autoFindInSelection`, `editor.find.seedSearchStringFromSelection`, `editor.find.loop`, `editor.find.findOnType`, `editor.find.cursorMoveOnType` and `editor.find.closeOnResult`. To try a local theme, put `themes/Paper.json` beside your profile's `settings.json` and set `"workbench.colorTheme": "Paper"`. The loader reads a subset of `colors` and inline `tokenColors`. You can override individual colors with `workbench.colorCustomizations`.

**Snippets** live in your profile's `snippets` directory. Use `c.json` for C or a `.code-snippets` file with a comma-separated `scope`. A folder can keep its own in `.vscode/*.code-snippets`. They work at several cursors and inside each other, and **Surround with Snippet** puts one around what's selected. Type the prefix and accept the suggestion with Tab. Tab and Shift+Tab move between placeholders, and typing in one fills in every other with the same number. Nested placeholders, choices such as `${1|int,long|}`, variables such as `$TM_FILENAME_BASE` and `$CURRENT_YEAR`, and transforms work as in VS Code. For example, a C snippet can look like this.

```json
{
  "Return a value": { "prefix": "retv", "body": "return ${1:value};$0" }
}
```

**Extensions that run code** need [Bun](https://bun.sh). The Extensions view (Cmd+Shift+X) searches Open VSX as you type, checks the download against its checksum and installs it. With nothing typed it lists what is installed and a few featured extensions, chosen by hand. Click one for its page, with its README and details. It updates and uninstalls too, as does the command palette, and **Disable** turns an extension off without uninstalling it. Opening the view asks Open VSX for the featured list and icons, which are kept for next time. Updates are looked for only when you ask. After the first one with code, CodeRed asks whether extension code may run (`codered.extensions.runCode`, off by default and only in your own settings). An extension can do anything you can on your computer, so its code runs only in folders you trust.

It's VS Code's own extension host, so many extensions should work, but this is a first version. ESLint, Prettier, Ruff, Tailwind CSS, YAML, Even Better TOML, markdownlint and Code Spell Checker have each been tried on a sample file. What they draw in the text shows too, such as Error Lens's messages after a line: backgrounds, boxes, underlines, words before and after text, marks beside the scroll bar and icons beside the line numbers, but not yet bold and italic text. Extensions' side panels work too, tried with GitLens, Bookmarks, Project Manager and Todo Tree: each gets a place on the activity bar, with its lists, buttons and menus. Views that VS Code puts inside its own Explorer or Source Control are in a panel named after the extension. Todo Tree finds nothing until its setting `todo-tree.ripgrep.ripgrep` names a copy of ripgrep, as CodeRed doesn't ship one. Web pages, debuggers and editor settings changed by an extension don't work yet, so views that are web pages only say so, and extensions' commands aren't in the command palette. Where a language has a server in `codered.languageServers`, extensions add their problems, quick fixes, suggestions and hover text beside it, and format when it can't or when `editor.defaultFormatter` names one; everything else comes from the server.

**Declarative extensions** can supply JSON themes, snippets and TextMate grammars. Put each unpacked extension in its own profile subdirectory, for example `extensions/publisher.name/package.json`. Restart CodeRed and select the theme by label or ID. Grammars colour files that CodeRed has no lexer of its own for, by the suffixes their extension declares. They have to be JSON.

To install from [Open VSX](https://open-vsx.org/), run the optional command below with Python 3.9 or newer. The installer checks the registry's SHA-256 digest and copies supported data into a new directory. It refuses to overwrite an installed package. Add `--profile Work` to target a named profile. For this example, set `workbench.colorTheme` to `Tokyo Night` and restart.

```sh
python3 scripts/install-extension.py enkia.tokyo-night --version 1.1.2
```

Add `--keybindings` only for a keymap you trust. Manually installed manifests can also supply shortcuts. They can invoke built-in commands without arguments, and your own `keybindings.json` takes precedence.

Set `workbench.iconTheme` to a contributed icon theme ID for Explorer and tab icons. Icons can be SVG files or letters of a WOFF, TrueType or OpenType font that comes with the theme. WOFF2 fonts and bitmap pictures aren't read.

## Notebooks

`.ipynb` files open as cells, with Markdown, text, errors and PNG or SVG pictures shown. Running cells needs a trusted folder and a Python 3 with `jupyter_client` and `ipykernel`; CodeRed says so if they're missing and installs nothing. To choose the Python, set `python.defaultInterpreterPath` in your own settings. Only Python runs for now, and widgets, JavaScript and LaTeX aren't shown.

## Testing

The Testing view (beaker icon in the activity bar, or `Cmd+; A` / `Ctrl+; A` to run all) discovers and runs tests in trusted folders for Python (`unittest` and `pytest`), Rust (`cargo test`), Go (`go test -json`), Vitest, Jest and Blood (`blood test`). Nothing is looked for or run until the folder is trusted and Testing is opened or a test command is used. Gutter marks run tests from the editor, failures show inline under the failing line and in the Test Results panel, and cancelling stops the started process group. Debugging individual tests and coverage aren't supported yet.

## Coding agents

The Chat view (Ctrl+Cmd+I, or Ctrl+Alt+I off the Mac) talks to an agent you have installed, if it speaks the [Agent Client Protocol](https://agentclientprotocol.com). Name it in your own `settings.json`; a folder's settings can't:

```json
"codered.agents": { "My Agent": { "command": "/path/to/agent", "args": [], "env": {} } }
```

An agent starts only in a folder you trust, and ending it ends the processes it started. What it asks to run is shown in full and waits for your answer, and files it writes through CodeRed are listed with what changed, to keep or undo. Conversations are saved per folder outside the workspace so you can list, reopen, resume (when the agent supports it) or delete them. You can choose an agent's modes, models, config options and slash commands, attach files or the editor's selection with `#` or from the command palette, select and copy from the conversation, and copy or insert code blocks at the cursor. An agent is a program of its own, so it can also do things without asking CodeRed: its own settings decide that. This is new and has only been tried with test agents.

## From a terminal

`codered file` opens it in the window whose folder holds it, or the one you used last. `codered folder` gets a window of its own. `codered one two` opens both folders in one window, and `codered --add folder` adds one to the window you used last. `-n`, `-r`, `-g file:line:column` and `--wait` mean what they do for `code`, so this makes it Git's editor:

    git config --global core.editor "codered --wait"

## What's missing

| | |
|---|---|
| More settings, full theme support, snippets, declarative extensions | In progress |
| Notebooks, testing, remote work, settings sync | Before 1.0 |
| Extensions that run code | First version |

[The roadmap](docs/ROADMAP.md) has the order, and [the compatibility matrix](docs/COMPATIBILITY-MATRIX.md) has every feature with its state and tests.

## Screenshots

| Command palette | Editors side by side |
|---|---|
| ![Command palette](docs/images/palette.png) | ![Two editors side by side](docs/images/split.png) |
| **Find and replace** | **Welcome** |
| ![Find and replace](docs/images/find.png) | ![The welcome screen](docs/images/welcome.png) |

**Markdown, with its preview**

![A Markdown file beside its preview](docs/images/preview.png)

**Every problem in one list**

![The problems panel, with errors from clangd](docs/images/problems.png)

**Git: every change beside what it was, and the history as a graph**

![The Source Control panel, and a file compared with its last version](docs/images/git.png)

**Tasks: a failed build, marked in the text**

![A build task in the terminal, with its error underlined in the file](docs/images/tasks.png)

**The terminal**

![A shell in the panel below the text](docs/images/terminal.png)

## Build and run

On a Mac you need Apple silicon, Xcode's command line tools and Blood 0.0.30 ([how](docs/TOOLCHAIN.md)). For Linux, [the Dockerfile](scripts/linux.Dockerfile) lists what to install, and `scripts/dev linux` runs every test in it.

```sh
git clone https://github.com/quanliew28/CodeRed.git
cd CodeRed
scripts/dev run .     # build and open this folder
scripts/dev app       # build/CodeRed.app
scripts/dev test      # every test
scripts/dev           # everything else
```

## Language servers

A server runs only if you name it in your own settings (Cmd+,). A folder you open can't start one.

```json
{ "codered.languageServers": { "rust": "rust-analyzer", "c": ["clangd", "--log=error"] } }
```

Cmd+Shift+M lists every problem and F8 goes to the next one. Cmd+Shift+U shows what Git and the language servers print, and the bell in the status bar keeps past messages. At the cursor, Cmd+K Cmd+I explains, F12 goes to the definition, Option+F12 shows it in place, Shift+F12 does so for references, Cmd+Shift+O lists what's in the file by name and Cmd+T what's in the folder, Shift+F12 lists the references and F2 renames. Cmd+. lists what the server offers to fix or refactor. A light bulb shows when there's something to offer. What a call takes shows while it's typed, or with Cmd+Shift+Space. Shift+Option+F formats the file; with `"editor.formatOnSave": true`, so does saving, and `"editor.codeActionsOnSave"` can fix the file or sort its imports first.

## Tasks

Cmd+Shift+B runs the default build task of your `.vscode/tasks.json`, and **Tasks: Run Task** in the command palette lists them all, package.json scripts included. Tasks that depend on others wait for them.

Errors are read by VS Code's problem matchers: `$tsc`, `$eslint-stylish`, `$eslint-compact`, `$go`, `$msCompile`, `$jshint`, `$lessCompile`, or your own. `$gcc` and `$rustc`, which need an extension in VS Code, are built in.

## Good to know

- On a Mac, screen readers get the text, the selection and a name for every control. That was checked through the system's accessibility interface, but nobody has used it with VoiceOver yet: reports are welcome.
- A file that isn't UTF-8 opens read-only until its encoding is known. Click the encoding at the bottom to choose it, or set `files.encoding`. It isn't guessed.
- The app is signed only for the Mac that built it.

## Contributing

Bug reports and pull requests are welcome: start with [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as [SECURITY.md](SECURITY.md) describes, not in an issue.

### AI contributors

CodeRed is built with the help of several coding agents and models:

| Agent | Models | Contributions |
|---|---|---|
| **Claude Code** | Claude Opus 5.6, Claude Sonnet 5.6 | Core editor, workbench, LSP, Git, terminal, tasks, debugging, themes, TextMate grammars, Chat view (ACP), notebooks, settings coverage, and Testing view foundations |
| **Codex** | GPT-6.3 Astra | Named profiles (`--profile`), JSON themes, icon glyphs, declarative extensions & Open VSX installer, keymaps, `task.saveBeforeRun`, and Windows shell/path support |
| **Antigravity** | Gemini Neon | Breadcrumbs & editor gaps, built-in TextMate grammars integration, Chat view completion, Testing view integration, Windows & Linux CI fixes, and multi-agent coordination |
| **OpenCode** | DeepSeek v4.1 Flash | Resizable terminal splits, terminal profile picker & OSC 7 split cwd, Notebooks v2 (Find, multi-cell selection, kernel picker, run marks), multi-session & compound debugging, `.code-profile` export/import & Settings Sync, Remote-SSH workspaces, compact menu bar, `editor.wordSeparators` in Find/smart select, shifted shortcuts, and live LSP reload |

### Tokens and cost

About 2.2 billion tokens went into CodeRed from 31 December 2026 to 2 January 2027. At the makers' list prices for their APIs that would be about **$555**, or **$147** for new input and output alone, leaving out what reading and writing the cache costs. It's an estimate of value, not a bill: a subscription costs something else.

| Agent | Model | New input | Cache writes | Cache reads | Output | Without cache | With cache |
|---|---|--:|--:|--:|--:|--:|--:|
| Claude Code | Claude Opus 5.6 | under 0.1 M | 13.6 M | 460.1 M | 3.1 M | $62 | $263 |
| Claude Code | Claude Sonnet 5.6 | under 0.1 M | 26.6 M | 1,025.2 M | 5.6 M | $56 | $225 |
| Claude Code | Claude Haiku 5.5 | under 0.1 M | 0.3 M | 0.8 M | under 0.1 M | $0.02 | $0.20 |
| Codex | GPT-6.3 Astra | 0.6 M | none | 60.1 M | 0.1 M | $9 | $33 |
| OpenCode | DeepSeek v4.1 Flash | 6.3 M | none | 468.8 M | 1.5 M | $2 | $3 |
| Antigravity | Gemini Neon | 4.2 M | none | 81.4 M | 0.3 M | $18 | $30 |
| **Total** | | **11.1 M** | **40.6 M** | **2,096 M** | **10.7 M** | **$147** | **$555** |

Counted from the logs these agents keep on the computer CodeRed is written on, so anything no longer there is missing. About 97% are cache reads: an agent reads its conversation again at every step, at a small part of the usual price. Prices are those of 2 January 2027 from [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [Google](https://ai.google.dev/gemini-api/docs/pricing) and [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing), the last outside its peak hours.

Loading is about four times as fast as VS Code's: a small file is on screen 0.17 s after launch, against 0.62 s, on an Apple M5 with VS Code 1.147.0 and no extensions. [How that was measured](docs/BENCHMARKS.md#loading-beside-vs-code).

More to read: [Architecture](docs/ARCHITECTURE.md) · [Measurements](docs/BENCHMARKS.md) · [Progress](docs/PROGRESS.md)

## Star history

<a href="https://github.com/quanliew28/CodeRed/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/quanliew28/CodeRed?style=flat&amp;color=dc1019&amp;labelColor=18181b"></a>
<a href="https://github.com/quanliew28/CodeRed/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/quanliew28/CodeRed?style=flat&amp;color=dc1019&amp;labelColor=18181b"></a>

<a href="https://www.star-history.com/#quanliew28/CodeRed&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=quanliew28/CodeRed&type=date&theme=dark">
    <img alt="Stars over time" src="https://api.star-history.com/chart?repos=quanliew28/CodeRed&type=date" width="600">
  </picture>
</a>

## License

MIT licensed. Some behaviour and test cases come from Microsoft's Code - OSS, also MIT: see [the notices](THIRD_PARTY_NOTICES.md). CodeRed isn't affiliated with Microsoft or Anomaly.
