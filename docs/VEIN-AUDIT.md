# Vein audit (with notes on Switchblade, Bloodshot and Zed)

Vein: `karamage/vein` at `60e1f567ba31133ea47ff35f84c283ba6cca20e6`, version 0.2.1, pins Blood 0.0.26 (CodeRed pins 0.0.28). MIT, Copyright (c) 2026 karamage. Read from source and README; not built or run.

## Organisation
Flat `src/` in one namespace (`vein`). Pure state (`model.blood`, `update.blood`, `buffer.blood`, `vim.blood`) emits `Req` values; `host.blood` performs them (files, processes, PTY, clipboard) and folds `Ev` values back. One thread, one event loop. Painting is separate (`canvas.blood`, `paint*.blood`, `rows.blood`). Compiler features (ownership, effects, semantic diff, replay) are one file each and make up much of the code.

## Size by language (tracked code, `wc -l`)
| Part | Lines |
|---|---|
| Blood, `src/` without `*_test.blood` | 18485 |
| Blood tests, `src/*_test.blood` | 2406 |
| Blood, all `.blood` files | 21049 |
| `tests/e2e/*.vein` scripts | 1035 |
| JavaScript (website only) | 312 |
| Shell | 164 |
| Objective-C (`mac/menu.m`) | 59 |
| Total counted by extension (excluding `.vein`) | 21584 |

## UI and rendering
Built on Blood `pkg/ui`, `ui.app`, `ui.tokens`. Immediate-mode: `update` marks state stale, the painter produces a `Canvas` display list (layers of rects, texts, icons, hit targets) once per change, and the window replays it. Hit testing uses the recorded areas. Because the canvas is plain data, tests run headless and can assert on visible text. Code text is placed on a monospace cell grid; tabs and non-ASCII are positioned glyph by glyph (`paint_code.blood` `Canvas.code`). Only visible rows are painted. Nothing is drawn when idle. macOS only as shipped (macOS 15+, Apple silicon).

## Buffer design (`buffer.blood`, 991 lines)
- `Vec<str>`, one string per line; positions are `(line, byte column)`.
- One `splice` primitive records `Change{at, removed, added}` and shifts all selections. An edit that changes the line count rebuilds the line vector (O(lines)).
- Undo: `Step{changes, before, after, kind}` with kinds Type, Erase, Other; consecutive steps of the same kind merge until sealed (moves, saves). No whitespace boundary, unlike VS Code. Dirty state is the undo depth at last save.
- Selections: anchor, caret, goal column; merged when touching; the main one is kept last.
- **CRLF is lost**: `split_lines` drops `\r` and `text()` joins with `\n`; no code that records the file's EOL was found, so saving a CRLF file would likely rewrite it as LF.
- Words: three classes, all code points >= 128 are word characters; no configurable separators. Cmd+D ignores whole-word and case rules.
- Character movement is by grapheme (`prev_grapheme`, `next_grapheme`), which is better than VS Code for emoji.

## Keyboard and IME
Keys are mapped in `input.blood` to actions; command palette entries in `cmd.blood`. Vim is a separate state machine that bypasses the IME in normal mode. IME: `main.blood` sets the candidate window position (`set_ime_cursor`); inline marked-text display was not verified. No user keybinding file or when-clause system was found.

## Clipboard
`ui.WindowHost.clipboard_write/read` behind `Req.ClipSet/ClipGet` (`host.blood`), with an in-memory clipboard for headless runs. Copy with no selection copies the line. Multi-caret paste spreads lines when counts match.

## Native code
Only `mac/menu.m` (adds Settings to the menu bar through a pipe that wakes the loop), declared with `ffi` in `package.blood`. The menu workaround shows `pkg/ui` cannot extend the app menu. External tools are started as processes (`blood lsp`, `git`, `grep`, `claude`, `curl`, `osascript` folder dialog).

## Benchmark method (`scripts/bench.sh`, `src/script.blood`)
Builds `.app` with `--opt z --lto thin`; size via `du` and zipped `ditto`; `bench 300` types and scrolls in a file made from Vein's source twice, timing state change plus `paint()` per step (mean and worst), **excluding GPU submission**; start is the median of 5 launches to first script line in a live window; idle CPU from `ps` cputime over 8 s; memory from `footprint`. Published: 3.0 MB app, 0.3 ms keystroke, 0.27 s start, 0.1 % idle, 95 MB (Apple M1). These are the author's numbers, not reproduced here. Any CodeRed comparison must use the same machine and state what is excluded.

## Lessons for CodeRed
- Keep state pure with effects as request values: it makes headless scripted end-to-end tests cheap (`tests/e2e/*.vein`: post events, `expect`/`absent` text). Copy the idea.
- Store EOL, BOM and final-newline state explicitly.
- A line vector is simple but costs O(lines) per line insert and holds no snapshot; keep the piece tree.
- Separate UTF-16 counting early for LSP.
- Plan native menus and dialogs: the toolkit lacks some of them.
- Check licences before copying: MIT allows it with the notice; record any copy in `THIRD_PARTY_NOTICES.md`.

## Switchblade (`anomalyco/switchblade`, `9bd4c51`, MIT)
Cross-platform native launcher in Blood (macOS, Linux, Windows). About 367 k lines of Blood, 107 k C, 50 k headers, 50 k Objective-C. Useful to CodeRed: packaging, signing and self-update scripts (`packaging/`, `scripts/`), per-platform build scripts, headless UI inspection for agents (no screen automation, `AGENTS.md`), a benchmark history file (`bench/history.tsv`, with binary size and p50 latencies per commit) and `bench/baseline.json`, local `libs/` over `pkg/ui`, WebAssembly plugins as an extension model. Linux builds need `wgpu-native`.

## Bloodshot (`anomalyco/bloodshot`, `c524d08`, MIT)
Film renderer in Blood with large native hosts (about 549 k Blood). Not an editor. Useful: an enforced layered package order (`ARCHITECTURE.md`, a DAG check command), one platform host directory per OS behind a single service, checked-in frame hashes (`perf/baseline.framemd5`), and a thorough `THIRD-PARTY-NOTICES.md`. It bundles OFL fonts and Apache-2.0 derived data.

## Zed (public docs only; no code read or copied)
- Licence: primarily GPL-3.0-or-later, Apache-2.0 where marked (README). Treat all code as off limits.
- Text: a rope built on `SumTree`, a B+ tree of small chunks whose node summaries hold byte length, UTF-16 length, line and longest-line data, so seeking in any dimension is O(log n); cheap reference-counted snapshots allow background parsing (zed.dev/blog/zed-decoded-rope-sumtree).
- UI: GPUI, elements lay out then paint into a scene of GPU primitives (quads, shadows, glyphs, icons, images); shaped text cached between frames; glyph atlas with subpixel variants; 8.33 ms budget at 120 FPS (zed.dev/blog/videogame).
- Lessons: summaries with multiple dimensions, snapshots for background work, cache shaping per line.
