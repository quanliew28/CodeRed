"""Times CodeRed and VS Code from launch to text on screen, on a Mac. Windows open and close for about two minutes.

    scripts/dev release && python3 scripts/race/race.py

Needs VS Code in /Applications and leave to record the screen. Both get empty profiles of their own in
build/race, so nobody's settings are read or changed. VS Code runs without extensions and AI features.
"""
import json
import os
import statistics
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / "build/race"
CODE = "/Applications/Visual Studio Code.app/Contents/MacOS/Code"
FILES = (("small", 0, 12), ("10mb", 10, 8), ("100mb", 100, 5))


def prepare():
    (DIR / "vs/User").mkdir(parents=True, exist_ok=True)
    (DIR / "cr").mkdir(exist_ok=True)
    both = {"workbench.colorCustomizations": {"editor.foreground": "#00ff00", "editor.background": "#101010"},
            "security.workspace.trust.enabled": False, "window.restoreWindows": "none", "editor.minimap.enabled": False}
    (DIR / "cr/settings.json").write_text(json.dumps(both))
    (DIR / "vs/User/settings.json").write_text(json.dumps({
        **both, "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off", "update.mode": "none",
        "chat.disableAIFeatures": True, "workbench.secondarySideBar.defaultVisibility": "hidden"}))
    top = ("█" * 60 + "\n") * 40
    line = "    for x in items { sum += x * 2 }  // adds them up\n"
    for name, size, _ in FILES:
        (DIR / f"{name}.txt").write_text(top + line * (size * 1_000_000 // len(line)))
    subprocess.run(["swiftc", "-O", ROOT / "scripts/race/race.swift", "-o", DIR / "race"], check=True)


def once(editor, name):
    """Milliseconds until the window, and until the text."""
    args = {"CodeRed": [ROOT / "build/codered"],
            "VS Code": [CODE, "--user-data-dir", DIR / "vs", "--extensions-dir", DIR / "vsx", "--disable-extensions", "-n"]}[editor]
    out = subprocess.run([DIR / "race", DIR / f"{editor}-{name}.png", "40", *args, DIR / f"{name}.txt"],
                         capture_output=True, text=True, check=True, env={**os.environ, "CODERED_HOME": str(DIR / "cr")}).stdout.split()
    time.sleep(1.2)
    if float(out[1]) < 0:
        raise SystemExit(f"{editor} never showed {name}")
    return float(out[0]), float(out[1])


def main():
    prepare()
    for _ in range(3):  # not counted: first starts read from a cold disk
        once("VS Code", "small")
        once("CodeRed", "small")
    print("| File | Editor | Window, median ms | Text, median ms | Fastest | Slowest | Runs |\n|---|---|---|---|---|---|---|")
    for name, _, runs in FILES:
        took = {"CodeRed": [], "VS Code": []}
        for i in range(runs):
            for editor in sorted(took, reverse=i % 2 == 1):
                took[editor].append(once(editor, name))
        for editor, all_ in took.items():
            text = [t for _, t in all_]
            print(f"| {name} | {editor} | {statistics.median(w for w, _ in all_):.0f} | {statistics.median(text):.0f} | {min(text):.0f} | {max(text):.0f} | {runs} |")


if __name__ == "__main__":
    main()
