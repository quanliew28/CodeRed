# Toolchain

Blood 0.0.28 (`#43475fb3`, tag `v0.0.28` = `c3b7430d`), `~/.blood/bin/blood`. Host used: macOS 26.6 arm64 (M5, 10 cores, 24 GB), Xcode 27.3, clang 21. Pre-alpha: no back-compat before 1.0.

## Commands

| Task | Command |
|---|---|
| Typecheck and ownership | `blood check` |
| Test | `blood test [TARGET] [-k TEXT]`; `--release`, `--asan`, `--tsan`, `--ubsan`, `--guard` |
| Lint | `blood lint [--fix]`; config `blood-lint.json`; exits 1 on warnings |
| Format | none: `blood fmt` says "formatting is not implemented yet" |
| Build | `blood build ENTRY -o OUT` |
| Run | `blood run ENTRY -- ARGS` |
| Profile, bench | `blood profile`, `blood bench` (not run) |
| API search | `blood map --sig 'std.*x*'`, `blood show --docs SYM`, `blood pkg search` |

Useful flags: `--db DIR` (compiler store, not accepted by `pkg`), `--json`, `--frozen`, `--offline`, `BLOOD_JOBS=N`.

## Release options

`build` strips `dbg` by default (release); `--dev` is `-O0`. Also `--opt 0|1|2|3|s|z`, `--lto thin|full`, `--pgo generate|use=`, `--symbols`, `--emit exe|cdylib|staticlib|dylib|ir`, `--emit-header`. Overflow checks stay on in release.

Run here: `--release`, `--lto thin`, `--opt s`, `--symbols`, `--asan` builds; `test --release/--asan/--tsan` (subsets for the sanitizers). Not run: `--lto full`, `--pgo`, `--emit dylib|ir`.

macOS output requires macOS 15.0+ (`MACOSX_DEPLOYMENT_TARGET` overrides).

## Targets

From `docs/targets.md` in the v0.0.28 source. Only the first and wasm were built here.

| `--target` | Outputs | Upstream status |
|---|---|---|
| `macos-arm64` | exe, cdylib, staticlib, dylib, ir | CI, release binary |
| `macos-x64` | exe, cdylib, dylib, ir | cross only, no CI |
| `linux-x64`, `linux-arm64` | exe, cdylib, staticlib, dylib, ir | release binaries |
| `*-unknown-linux-musl` | exe, staticlib, ir | cross only |
| `windows-x64`, `windows-arm64` | exe, cdylib, dylib, ir | experimental |
| `wasm32-unknown`, `wasm32-wasi` | exe, cdylib, ir | needs `wasm-ld` |
| `ios`, `maccatalyst`, `tvos`, `visionos`, `watchos` (+ sims) | staticlib, ir | cross only |
| `android-arm64` | exe, cdylib, dylib, ir | NDK |

## Packages and dependencies

- `package.blood`: `name`, `entry`, `toolchain`, `src`, `deps`, `test_deps`, `ffi`, `grants`, `caps`. `workspace.blood`: `members`, `toolchain`.
- `package.lock` pins commit and content hash. First-party deps (`source: .Blood`) fetch at the compiler's tag from GitHub; also `.Path` and `.Git`. No central registry.
- `blood pkg add|remove|update|lock|fetch|why|info|search` (`lock` and `update` run here). Cache: `~/.cache/blood/v1/pkgs`.
- FFI is deny-by-default: a package lists C symbols in `ffi.symbols`; a dependency with native code needs `allow_ffi: true`, and `ui` also `allow_callbacks: ["blood_ui_live_relayout_cb"]`.
- `toolchain: "0.0.28"` pins the compiler. After changing it run `blood pkg update`.
- `app/package.blood` pins just `ui.desktop` to the merge of [Blood #13413](https://github.com/anomalyco/blood/pull/13413). This removes a Windows header that led to an inline assembly refusal during linking. Return it to `.Blood` when the pinned compiler release contains the fix.

## Compile time

Vein (about 21k lines, deps `ui`, `ui.app`, `vt`, `pty`, `syntax`, `fuzzy`, `diff`), copied, pin changed 0.0.26 to 0.0.28. No source changes needed. Single run each on a shared machine; packages already in the cache; "cold" means an empty `--db` (global object cache not cleared).

| Step (in order) | Wall |
|---|---|
| `pkg update` (16 lock entries) | 8.8 s |
| `check`, cold | 2.7 s |
| `check`, warm | 0.04 s |
| `build vein.main`, after check | 10.1 s |
| same, unchanged | 0.08 s |
| `check` after adding one function | 0.41 s |
| `build --release` afterwards | 1.2 s |
| `test`, 161/161 passed | 12.0 s |

Resulting binary: 5.0 MB.
