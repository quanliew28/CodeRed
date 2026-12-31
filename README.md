# CodeRed

**Written in Blood. Built for Code.**

A native code editor for macOS that works the way VS Code does, written in [Blood](https://github.com/anomalyco/blood). No Electron, no browser engine, no JavaScript. The program is 2.5 MB.

![The editor](docs/images/servers.png)

This is a developer preview (0.1.0). The goal is a drop-in replacement for VS Code. Today it's usable for editing text and code, and it's far from everything VS Code does: see [what works](docs/COMPATIBILITY-MATRIX.md) and [what's next](docs/ROADMAP.md).

## What works

- Tabs, up to four editors side by side, a file explorer that creates, renames and deletes to the Trash, Quick Open and a command palette
- Multiple cursors, moving and copying lines, comments, bracket pairs, full undo and redo
- Find and replace with case, whole word and regular expressions
- Colours for Blood, Rust, C, C++, Python, JavaScript, TypeScript, JSON, Markdown, Shell, HTML, CSS and others
- Suggestions while you type, problems, hover and Go to Definition from language servers you choose
- Saving that replaces a file only once the new contents are safely written, notices when another program changed it, and asks before anything is lost
- VS Code's names and default keys for the commands it has, and its `keybindings.json`, with two-step keys and `when`
- Unsaved text and open tabs that come back at the next start, after a crash too
- Twenty-one of VS Code's settings, for all files, one folder or one language, among them auto save, clean-up on save and hidden files
- **Import Settings and Shortcuts from VS Code** in the command palette, which also lists what CodeRed can't use yet

It has no network code, and the compiler would refuse any: the app's package doesn't have that permission.

## Build and run

You need an Apple silicon Mac, Xcode's command line tools and Blood 0.0.28 ([how](docs/TOOLCHAIN.md)).

```sh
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

F8 goes to the next problem, Cmd+K Cmd+I explains what's at the cursor, F12 goes to its definition.

## Good to know

- Only macOS on Apple silicon has been built and tested.
- Screen readers can't read the editor yet.
- Files that aren't UTF-8 open read-only.
- The app is signed only for the Mac that built it.

[Architecture](docs/ARCHITECTURE.md) · [Measurements](docs/BENCHMARKS.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

MIT licensed. Some behaviour and test cases come from Microsoft's Code - OSS, also MIT: see [the notices](THIRD_PARTY_NOTICES.md). CodeRed isn't affiliated with Microsoft or Anomaly.
