"""Check the fixed 0.5 inventory against regenerated docs/SETTINGS.md."""
from collections import Counter
from pathlib import Path
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
baseline = subprocess.check_output(
    ["git", "show", "98e836e:docs/SETTINGS.md"], cwd=root, text=True
)
current = (root / "docs/SETTINGS.md").read_text(encoding="utf-8")


def names(section):
    return set(re.findall(r"^\| `([^`]+)` \|", section, re.M))


target = names(baseline.split("## Not yet\n", 1)[1])
if len(target) != 543:
    sys.exit("Unexpected 0.5 baseline")
supported = names(current.split("## Supported\n", 1)[1].split("## Not yet\n", 1)[0])
# Those agreed not to apply (browser, cloud, AI, extension code) aren't part of the goal.
dropped = (target & names(current.split("## Doesn't apply\n", 1)[1].split("## Supported\n", 1)[0])) - supported
remaining = target - supported - dropped
print(f"{len(target & supported)}/{543 - len(dropped)} supported, {len(remaining)} remaining, {len(dropped)} don't apply")
for area, count in sorted(Counter(k.split('.')[0] for k in remaining).items()):
    print(f"{area}: {count}")
if "--list" in sys.argv:
    print("\n".join(sorted(remaining)))
sys.exit(bool(remaining))
