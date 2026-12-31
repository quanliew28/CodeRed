#!/bin/sh
# Runs every probe. Opens one window for about a second. Never touches the system clipboard.
# Override: BLOOD (compiler), PROBE_TMP (output and compiler stores).
cd "$(dirname "$0")" || exit 2
BLOOD=${BLOOD:-"$HOME/.blood/bin/blood"}
T=${PROBE_TMP:-"${TMPDIR:-/tmp}/codered-probes"}
mkdir -p "$T"
fail=0
step() {
    name=$1; shift
    if "$@" >"$T/step.log" 2>&1; then echo "PASS $name"; else echo "FAIL $name"; tail -15 "$T/step.log"; fail=1; fi
    grep -E '^ok listed|^[a-z_]+\.blood:[0-9]+: |^add=|^dlopen|^wasm lines' "$T/step.log" | sed 's/^/     /'
}
b() { "$BLOOD" --db "$T/db" "$@"; }

step "lock"        "$BLOOD" pkg lock
step "check"       b check
step "test"        b test
step "lint"        b lint
step "headless"    b run probes.shot.main -- "$T/probe.png"
step "window"      b run probes.window.main

cd nativelib || exit 2
n() { "$BLOOD" --db "$T/db-lib" "$@"; }
step "cdylib"      n build probes.exports.main --emit cdylib --emit-header "$T/exports.h" -o "$T/libprobe.dylib"
step "cdylib host" sh -c 'clang -I"$0" host.c "$0/libprobe.dylib" -Wl,-rpath,"$0" -o "$0/host_dyn" && "$0/host_dyn"' "$T"
step "staticlib"   n build probes.exports.main --emit staticlib -o "$T/libprobe.a"
step "static host" sh -c 'clang -I"$0" host.c "$0/libprobe.a" -o "$0/host_static" && "$0/host_static"' "$T"
if command -v wasm-ld >/dev/null && command -v node >/dev/null; then
    step "wasm build" n build probes.exports.main --target wasm32-wasip1 -o "$T/probe.wasm"
    step "wasm run"   node run_wasm.mjs "$T/probe.wasm"
else echo "SKIP wasm (needs wasm-ld and node)"; fi
cd ../dl || exit 2
step "dl build"    "$BLOOD" --db "$T/db-dl" build probes.dl.main -o "$T/dl"
step "dlopen run"  "$T/dl" "$T/libprobe.dylib"
cd ..

# Each repro must be refused with the named diagnostic.
expect() {
    name=$1; want=$2; manifest=$3; shift 3
    d="$T/repro-$name"; mkdir -p "$d"; cp "repro/$name.blood.txt" "$d/a.blood"
    printf '%s\n' "$manifest" >"$d/package.blood"
    if (cd "$d" && "$BLOOD" --db "$d/db" "$@") >"$T/step.log" 2>&1; then echo "FAIL repro $name: accepted"; fail=1
    elif grep -q "$want" "$T/step.log"; then echo "PASS repro $name (refused: $want)"
    else echo "FAIL repro $name: unexpected output"; tail -5 "$T/step.log"; fail=1; fi
}
plain='Package { name: "repro" }'
expect use_after_move use_after_move "$plain" check
expect live_view live_view "$plain" check
expect static_frameworks "static archive cannot embed" \
    'Package { name: "repro", ffi: Ffi { symbols: ["repro_add"], macos: Link { frameworks: ["CoreFoundation"] } } }' \
    build repro.main --emit staticlib -o out.a
exit $fail
