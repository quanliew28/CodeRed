#!/bin/sh
# Works in a real window on Linux, on a display nobody sees, as the tests can't: types, saves, copies,
# pastes, undoes and opens the command palette. scripts/window-test.sh PROGRAM
# Needs Xvfb, openbox, xdotool and a Vulkan driver. Leaves window.png where it ran if something failed and `import` is there.
set -u
program=$1; work=$(mktemp -d); export DISPLAY=:97 CODERED_HOME="$work/home" XDG_RUNTIME_DIR="$work/run"
unset WAYLAND_DISPLAY; mkdir -p "$CODERED_HOME" "$XDG_RUNTIME_DIR"; chmod 700 "$XDG_RUNTIME_DIR"
echo '{ "workbench.startupEditor": "none" }' > "$CODERED_HOME/settings.json"
Xvfb :97 -screen 0 1000x700x24 >/dev/null 2>&1 & x=$!
for _ in $(seq 100); do xdotool getdisplaygeometry >/dev/null 2>&1 && break; sleep 0.1; done
openbox >/dev/null 2>&1 & o=$!
sleep 0.5
file="$work/a.txt"; printf 'one\n' > "$file"
p=
done_with() { pkill -x codered; kill $p $o $x 2>/dev/null; wait 2>/dev/null; rm -rf "$work"; exit "$1"; }
fail() { echo "FAILED: $1"; echo "the file has:"; cat "$file"; cat "$work/out"; command -v import >/dev/null && import -window root window.png; done_with 1; }
# Waits until the file reads as it should, for ten seconds.
reads() { for _ in $(seq 50); do [ "$(cat "$file")" = "$1" ] && { echo "ok: $2"; return; }; sleep 0.2; done; fail "$2"; }
key() { xdotool key --delay 60 "$@"; sleep 0.4; }
# Where the program is, for when no window comes.
stuck() {
    command -v gdb >/dev/null || { [ -n "${CI:-}" ] && sudo apt-get install -yqq gdb >/dev/null 2>&1; }
    for q in $(pgrep -x codered); do echo "process $q:"; grep -E 'State|Threads' "/proc/$q/status"; sudo -n gdb -p "$q" -batch -ex 'thread apply all bt 25' 2>/dev/null | grep -E '^#|^Thread'; done
}
open() {
    "$program" "$file" > "$work/out" 2>&1 & p=$!
    for _ in $(seq 150); do xdotool search --onlyvisible --name CodeRed >/dev/null 2>&1 && return; sleep 0.2; done
    stuck; fail "a window opens, time $1"
}
# With a display that isn't there it says so and ends.
DISPLAY=:96 timeout 30 "$program" "$file" > "$work/out" 2>&1; [ $? = 1 ] && grep -q "can't open a window" "$work/out" || fail "it ends without a display"
echo "ok: it ends without a display"
# More than once, since one start in several is easily missed.
for n in 1 2 3 4; do
    # An AppImage's launcher can go and leave the program.
    open $n; pkill -x codered; wait $p 2>/dev/null
    for _ in $(seq 50); do xdotool search --onlyvisible --name CodeRed >/dev/null 2>&1 || break; sleep 0.1; done
done
open 5
echo "ok: a window opens"; sleep 2
xdotool type --delay 40 'two '; key ctrl+s; reads 'two one' "typing and Ctrl+S"
key ctrl+a; key ctrl+c; key ctrl+End; key ctrl+v; key ctrl+s
reads 'two one
two one' "Ctrl+A, Ctrl+C and Ctrl+V"
key ctrl+z; key ctrl+s; reads 'two one' "Ctrl+Z"
key ctrl+shift+p; xdotool type --delay 40 'Transform to Uppercase'; sleep 0.6; key Escape; key ctrl+a
key F1; xdotool type --delay 40 'Transform to Uppercase'; sleep 0.6; key Return; key ctrl+s; reads 'TWO ONE' "the command palette"
kill -0 $p 2>/dev/null || fail "it's still running"
done_with 0
