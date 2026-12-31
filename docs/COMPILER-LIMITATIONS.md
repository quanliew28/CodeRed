# Compiler and toolchain limitations (Blood 0.0.28)

Only items observed by running the probes.

## L1. Static libraries cannot carry link flags

`--emit staticlib` fails when the package or a dependency declares `-l`, `-L`, `-framework` or linker flags, so anything depending on `ui` cannot be a static library.

```blood
// package.blood
Package { name: "repro", ffi: Ffi { symbols: ["repro_add"], macos: Link { frameworks: ["CoreFoundation"] } } }
// a.blood
namespace repro
@export("repro_add") pub fn add(a: u32, b: u32) -> u32 { a + b }
pub fn main() {}
```

`blood build repro.main --emit staticlib -o out.a` prints `static archive cannot embed a package's -l/-L/-framework/ld flags; the app linking ... must link them` and exits 1.
Workaround: put exported code in a package without link flags or native dependencies (`probes/nativelib/`), or ship a cdylib.

## L2. No formatter

`blood fmt` prints `formatting is not implemented yet`. Workaround: follow `blood guide style`; `blood lint --fix` covers some rules only.

## L3. One compiler store per workspace root

Reusing `--db DIR` for a second package root fails: `--db '...' belongs to workspace '...'`. Workaround: one `--db` per root, or `blood load .` to rebind.

## L4. No method call through `Box`

```blood
namespace repro
enum List { Nil, Cons { head: u64, tail: Box<List> } }
fn List.total(l: List) -> u64 {
    match l { .Nil => 0, .Cons { head, tail } => head + tail.total() }
}
```

Refused with `dot_call: no method .total on std.Box<List>`. Workaround: `List.total(tail.view())`.

## Language rules that look like limitations (by design)

- No imports, `dyn`, associated types, `as` casts, or tail-call guarantee (`blood guide traps`).
- Capturing closures cannot be stored; use an enum of messages.
- `extern service` symbols, including `@indirect`, must be listed in `ffi.symbols`.
- `std.Unsafe` can be opened only by the entry `main`, a test, or a needs-free export (in the probes, a `main` other than the manifest entry was refused).

## Windows: `ui.desktop` is refused in 0.0.28

Blood doesn't let a downloaded package bring inline assembly into an x64 Windows build, and `ui.desktop` did so through `wchar.h`. Fixed upstream on 31 December 2026 (anomalyco/blood#13413), after 0.0.28. The type-check and the `core` and `lsp` tests pass on Windows; the app can be built there once a release has the fix and `workspace.blood` names it.

## The toolkit's menu bar is fixed

`ui.app` builds App, Edit, View and Window menus and offers no way to add to them, though `ui.Menu` can describe one. `menubar/menubar_mac.m` adds ours. A menu runs an item for its shortcut before the window sees the key, which would break shortcuts of two steps, and on macOS 26 a menu delegate's `menuHasKeyEquivalent:` doesn't stop it (tried). So our items carry their shortcuts only while the menu is open.
