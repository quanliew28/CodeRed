#!/usr/bin/env python3
"""Holds the scopes our grammars give against VS Code's expected results.

    python3 -I scripts/colorize.py DIR [NAME...]

DIR is a checkout of the VS Code commit in docs/UPSTREAM-AUDIT.md. A line agrees when every
character on it has the same stack of scopes. With names, shows where those files differ."""
import json, os, pathlib, subprocess, sys, tempfile

upstream = pathlib.Path(sys.argv[1]).resolve() / "extensions/vscode-colorize-tests/test"
here = pathlib.Path(__file__).resolve().parent.parent
wanted = sys.argv[2:]

def main():
    cases = []
    for fixture in sorted((upstream / "colorize-fixtures").iterdir()):
        result = upstream / "colorize-results" / (fixture.name.replace(".", "_") + ".json")
        if result.exists() and (not wanted or fixture.name in wanted): cases.append((fixture, result))
    env = dict(os.environ, PATH=str(pathlib.Path.home() / ".blood/bin") + os.pathsep + os.environ["PATH"])
    (here / "build").mkdir(exist_ok=True)
    tool = here / "build/colorize"
    subprocess.run(["blood", "build", "app/src/bench/colorize.blood", "--release", "-o", str(tool)], cwd=here, env=env, check=True, stdout=sys.stderr)
    with tempfile.NamedTemporaryFile("w", delete=False) as names:
        names.write("".join(str(f) + "\n" for f, _ in cases))
    got = subprocess.run([str(tool)], env=dict(env, CODERED_COLORIZE=names.name), capture_output=True, check=True).stdout.decode("utf-8", "replace")
    os.unlink(names.name)
    ours, scopes = {}, {}
    for block in got.split("\x01")[1:]:
        head, _, body = block.partition("\n")
        name, scope = head.split("\x02")
        scopes[name] = scope
        ours[name] = [l.split("\x02") for l in body.split("\n") if l.count("\x02") == 2]

    total, agree, whole, skipped = 0, 0, 0, []
    for fixture, result in cases:
        name = fixture.name
        if not scopes.get(name): skipped.append(name); continue
        text = fixture.read_bytes().decode("utf-8-sig", "replace").replace("\r\n", "\n").split("\n")
        mine = [[None] * len(l) for l in text]
        at = {}
        for n, part, names in ours[name]:
            n = int(n)
            k = at.get(n, 0)
            mine[n][k:k + len(part)] = [names] * len(part)
            at[n] = k + len(part)
        # Upstream's tokens run through the text, leaving out the ends of lines.
        theirs = [[None] * len(l) for l in text]
        line, col = 0, 0
        for token in json.loads(result.read_text(encoding="utf-8")):
            rest = token["c"].replace("\r", "").replace("\n", "")
            while rest:
                while line < len(text) and col >= len(text[line]): line, col = line + 1, 0
                if line >= len(text): break
                take = min(len(rest), len(text[line]) - col)
                theirs[line][col:col + take] = [token["t"]] * take
                rest, col = rest[take:], col + take
        lines = [i for i, l in enumerate(text) if l]
        good = [i for i in lines if mine[i] == theirs[i]]
        total += len(lines); agree += len(good); whole += len(good) == len(lines)
        print("%-34s %-28s %5d / %-5d" % (name, scopes[name], len(good), len(lines)))
        if wanted:
            for i in [i for i in lines if mine[i] != theirs[i]][:12]:
                c = next(c for c in range(len(text[i])) if mine[i][c] != theirs[i][c])
                print("  line %d col %d: %r\n    ours   %s\n    theirs %s" % (i + 1, c, text[i][:120], mine[i][c], theirs[i][c]))
    files = len(cases) - len(skipped)
    print("\n%d of %d lines agree (%.1f%%); %d of %d files agree throughout." % (agree, total, 100 * agree / max(total, 1), whole, files))
    if skipped: print("No grammar of ours: %s" % ", ".join(skipped))

main()
