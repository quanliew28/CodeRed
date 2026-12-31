# Feasibility probes

```sh
./probes/run_all.sh
```

Needs Blood 0.0.28, Xcode command line tools; the wasm steps also need `wasm-ld` and `node` (skipped if absent). The first run fetches packages. Opens one window for about a second. Does not touch the system clipboard or open file dialogs. Outputs and compiler stores go to `${PROBE_TMP:-$TMPDIR/codered-probes}`.

| Path | Probes |
|---|---|
| `lang_tests.blood` | numbers, bytes, buffers, collections, structs/enums, generics, ownership, recursion, index arena |
| `effects_tests.blood` | typed errors, effects/layers, defer |
| `fs_tests.blood` | read/write, mmap, temp + fsync + rename, `write_atomic` |
| `text_tests.blood` | Unicode, UTF-8/16, graphemes, width |
| `concurrency_tests.blood` | parallel map, atomics, mutex, channel, `all`, cancellation |
| `ffi_tests.blood`, `native/` | calling C and libc |
| `system_tests.blood` | timer, process, SIMD |
| `ui_app.blood`, `ui_tests.blood` | headless UI: mouse, keys, IME, scroll, resize |
| `desktop_tests.blood` | file dialogs and file clipboard (in-memory host) |
| `pty_tests.blood` | shell on a PTY |
| `window.blood` | real window, Metal present, self-quit |
| `shot.blood` | windowless native host, injected events, PNG |
| `nativelib/` | cdylib, staticlib, wasm32-wasip1 |
| `dl/` | dlopen + indirect call |
| `repro/` | diagnostics that must be refused |

`nativelib/` and `dl/` are separate packages and need their own `--db` (see the script).
Results: [../docs/BLOOD-FEASIBILITY.md](../docs/BLOOD-FEASIBILITY.md).
