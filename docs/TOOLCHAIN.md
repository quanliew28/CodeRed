# Toolchain

Blood 0.0.30 (`#76630ce8`, tag `v0.0.30` = `c28f0905`), `~/.blood/bin/blood`. Host used: macOS 26.6 arm64 (M5, 10 cores, 24 GB), Xcode 27.3, clang 21. Pre-alpha: no back-compat before 1.0.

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

From `docs/targets.md` in the v0.0.28 source, not checked again since. Only the first and wasm were built here.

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
- `toolchain: "0.0.30"` pins the compiler. After changing it run `blood pkg update`.
- From 0.0.30 on, macOS and Linux on arm64 need Apple Clang 17 or Clang 18. `blood` runs the version `workspace.blood` names, whichever is the default.
- To upgrade: change the pins in `workspace.blood`, `probes/`, `.github/workflows/build.yml` (and its checksum of `install.sh`, after reading what changed in it) and `scripts/linux.Dockerfile`; run `blood pkg update` here and in `probes/`; then `blood rewrite --to NEW --from OLD` lists what needs a hand. From 0.0.28 to 0.0.30 that was one thing: watching files needs `std.os.Libc`.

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
