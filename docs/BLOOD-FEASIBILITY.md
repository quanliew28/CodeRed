# Blood feasibility for CodeRed

Blood 0.0.28, macOS 26.6 arm64, 2026-12-31. Reproduce with `./probes/run_all.sh` (last run: all steps PASS, 41/41 tests, about 15 s with warm package cache).

Verdict: a native macOS editor is feasible. The gaps that matter are native IME and pasteboard behaviour (not yet exercised by hand), no formatter, and pre-alpha churn.

Status: VERIFIED (ran), PARTIAL (part ran, rest named), UNSUPPORTED, UNTESTED, BLOCKED (none).

Command keys, run in `probes/`: **T** = `blood test` (41/41 passed). **R** = `./run_all.sh`.

| Capability | Status | Probe, command, result |
|---|---|---|
| Integer and float arithmetic | VERIFIED | `lang_tests.blood`, T |
| Byte arrays, mutable buffers | VERIFIED | `lang_tests.blood`, T |
| Vec, Map, VecDeque | VERIFIED | `lang_tests.blood`, T |
| Structs, enums, generics | VERIFIED | `lang_tests.blood`, T |
| Ownership and borrowing | VERIFIED | `lang_tests.blood` (T); `repro/use_after_move`, `repro/live_view` refused (R) |
| Recursive structures, index arena | VERIFIED | `lang_tests.blood`, T |
| Typed errors, typed effects, defer | VERIFIED | `effects_tests.blood`, T |
| File read/write | VERIFIED | `fs_tests.blood`, T |
| mmap files (read-only) | VERIFIED | `fs_tests.blood`, `mmap_ro_fd` and `mmap_ro_os` on 1 MiB, T |
| Atomic rename + fsync | VERIFIED | `fs_tests.blood`: manual temp/sync/rename/`sync_dir_os` and `write_atomic`, `write_durable`, T. Crash safety not tested |
| Unicode, UTF-8 validation | VERIFIED | `text_tests.blood`, T |
| UTF-8/UTF-16 conversion | VERIFIED | `text_tests.blood`, including lone surrogate refusal, T |
| Grapheme segmentation, width | VERIFIED | `text_tests.blood`: combining mark, ZWJ emoji, flag, CRLF, T. Not the full Unicode test suite |
| Threads | VERIFIED | `concurrency_tests.blood`, `PoolTasks`, `par_map`, T |
| Sync primitives | VERIFIED | `Atomic`, `Mutex`, `Channel`; also `test --tsan -k atomics` 1/1 |
| Async/tasks/cancellation | VERIFIED | `all`, `scope`/`fork`, `CancelSource`, `with_timeout`. Structured tasks, no async/await |
| Native FFI | VERIFIED | `ffi_tests.blood` + `native/probe.c`, T |
| Dynamic library (cdylib) | VERIFIED | `nativelib/`, C host prints `add=5 lines=3`, R |
| Runtime loading (dlopen) | VERIFIED | `dl/dlopen.blood` prints `dlopen add=42`, R |
| Static library | PARTIAL | `nativelib/` links into C (R). UNSUPPORTED if the package graph has link flags (L1) |
| High-resolution timer | VERIFIED | `std.perf.now_ns`, `system_tests.blood`, T |
| Process execution, timeout | VERIFIED | `system_tests.blood`, `std.sys.run_bytes`, T |
| SIMD | VERIFIED | `system_tests.blood`, `u8x16` compare and bitmask, T |
| WebAssembly | VERIFIED | `wasm32-wasip1` built and run in node: `wasm lines=2`, R. Browser and `wasm32-unknown-unknown` untested |
| PTY | VERIFIED | `pty_tests.blood`: `/bin/sh` sees a TTY, `stty size` = `24 100`, T. Resize and signals untested |
| Native window | VERIFIED | `window.blood`: 59 frames in 1 s, 840x400 px, closed itself, R. On-screen image not inspected |
| Metal rendering | VERIFIED | window present (R); `shot.blood` renders offscreen |
| Headless rendering to PNG | VERIFIED | `shot.blood`: `read_pixels=1344000 screenshot=true`, R. PNG inspected: CJK, combining mark, colour emoji render |
| Mouse input | PARTIAL | down/up/wheel injected through the native host (`shot.blood`) and `ui.Input` (`ui_tests.blood`). Physical devices untested |
| Keyboard input | PARTIAL | `ui.Input.Key` incl. Cmd+A/C, Backspace (`ui_tests.blood`). macOS keyDown path untested |
| IME | PARTIAL | `Preedit`/`Commit` into a text field (`ui_tests.blood`). Real input method composition and candidate window untested |
| Text clipboard | PARTIAL | in-scene copy verified; headless window returns `.None`. `ui.Window.clipboard_read/write` against the system pasteboard: signature only |
| File and PNG clipboard | PARTIAL | files on `Host.Memory` (`desktop_tests.blood`); PNG and `Host.Live` signature only |
| File dialogs | PARTIAL | `Host.Memory` (`desktop_tests.blood`). Real NSOpenPanel/NSSavePanel untested |
| Larger project build | VERIFIED | Vein copy checks, builds, 161/161 tests at 0.0.28 (see TOOLCHAIN.md) |
| Format | UNSUPPORTED | `blood fmt`: not implemented |
| Lint | VERIFIED | `blood lint`, R |
| Linux, Windows, iOS, Android builds | UNTESTED | |

## Editor integration notes

**Text.** `str` is UTF-8 bytes. `std.text.next_grapheme(s, at)` / `prev_grapheme(s, at)` / `grapheme_count(s)` / `str_width(s)`; `_bytes` variants take `[u8]`. `std.utf16.utf8_to_utf16` / `utf16_to_utf8_strict` for LSP positions. Slicing inside a scalar traps.

**IME** (`pkg/ui`):
- Events: `ui.Input.Preedit { text, cursor_start, cursor_end }`, `ui.Input.Commit { text, composed }`, offsets in bytes. An empty Preedit can precede a composed Commit.
- Raw host: `ui.engine.EV_PREEDIT`/`EV_COMMIT`; convert with `ui.Window.event_input(sh, ev, x, y) -> Option<ui.Input>`, which fetches the text.
- Custom editor surface: `ui.ImeCursor.at(rect: ui.Rect, sel_start: u32, sel_end: u32)`, `ui.WindowHost.set_ime_cursor(host: u64, cursor: [ui.ImeCursor]) -> u64`. Not run here; check how `ui.Scene` sets it for its own fields before relying on a manual call.

**Clipboard** (`needs { ui.WindowHost }`):
- `ui.Window.clipboard_read(sh: ui.Window) -> Option<str>`
- `ui.Window.clipboard_write(sh: ui.Window, text: str) -> bool` (empty text clears)
- Wrap these in your own service so tests can use memory; `ui` has no in-memory text clipboard layer that the probes found.
- Files/PNG: `ui.desktop.clipboard_read_files()`, `clipboard_write_files(paths: [str])`, `clipboard_read_png()`, `clipboard_write_png(png: [u8])`.

**File dialogs** (`Dep { name: "ui.desktop", source: .Blood, allow_ffi: true }`; `needs { ui.desktop.Host }`, `fails { ui.desktop.Error }`):
- `ui.desktop.open_files(ui.desktop.OpenFileOptions { can_choose_files, can_choose_directories, allows_multiple, allowed_extensions, .. }) -> Option<Vec<str>>`
- `ui.desktop.save_file(ui.desktop.SaveFileOptions { directory, default_name, .. }) -> Option<str>`
- Layers: `Host.Live` (needs `DesktopSys`), `Host.Memory` with `MemoryDesktopCtrl.push_open_reply`.

**mmap** (`needs { std.sys.Fs }`):
- `std.sys.Fs.mmap_ro_os(path: std.path.OsPath) -> std.ReadMap`, `mmap_ro_fd(fd: std.os.Fd) -> std.ReadMap`
- `map.view_of() -> [u8]`, `map.len()`, `map.close()?`. `ReadMap` is linear.
- Only for files nobody else writes. An editor's files can change underneath it: copy into its own buffer, or use `mmap_shm_ro_fd` -> `std.SharedReadMap`.

**Save.** `std.sys.Fs.write_durable(path, bytes, std.os.SyncMode.Stable)` or `write_atomic`. Permission, symlink and xattr preservation were not probed.

**Headless rendering:**
- Logic only, no native host: `ui.Scene.open<Msg>(cap, vw, vh)`, `ui.FakeShell {}`, `ui.OutlineText {}`, `w.step_with(app, mut sh, text, draw)`, `w.input_with(mut app, ev, draw, on)`.
- Pixels: `ui.Window.open(w, h, title, theme, ui.SurfaceMode.Headless {})`, `w.step_host(app, mut sh)`, `sh.present_offscreen(mut w, kind, false)`, `sh.pixel_size()`, `sh.read_pixels(mut dst) -> u64` (BGRA8, `w*4` stride), `sh.screenshot(path) -> bool`.
- Inject: `ui.WindowHost.post_event(host, kind, mods, a, b)`; pointer coordinates are points times 16. Wheel `b = -32*16` arrived as `dy = +32`.
- `ui.Window.headless(.Dark)` has no host: no clipboard, pixels or screenshot.
- Any `ui` window binary also accepts `--headless-render out.png --frames 2` (run once by hand on `window.blood`).
- Set a background style on the root; the probe PNG without one is transparent.

**Behaviour that surprised.**
- `std.sys.run_bytes` with `timeout_ns` fails with `IoKind.TimedOut`; it does not return `timed_out: true`.
- `std.test.TempDir`, `std.os.Fd`, `std.ReadMap`, `Pty` are linear: with `?` in scope, `defer` the close.
- `ui.TextField.apply_change` borrows its change; do not `move` it.
- Exported (`@export`) functions cannot be called from ordinary helpers; share a plain `fn`.
- A cdylib has install name `@rpath/...`: link hosts with `-Wl,-rpath,DIR`.
- `Pty.close` can block for up to about 2 s: keep it off the UI thread.
