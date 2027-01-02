#!/usr/bin/env python3
"""Writes app/src/emoji_table.blood from upstream's extensions/git/resources/emojis.json.

    scripts/emojis.py PATH-TO-VSCODE-SOURCE
"""
import json, os, re, sys

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source = os.path.join(sys.argv[1], 'extensions/git/resources/emojis.json')
table = json.load(open(source, encoding='utf-8'))
# Only names upstream's expression can find.
names = sorted(n for n in table if re.fullmatch(r'[-+_a-z0-9]+', n) and table[n])

def esc(s):
    return ''.join('\\u{%X}' % ord(c) if ord(c) > 0x7e or c in '"\\$' or ord(c) < 0x20 else c for c in s)

# One line a name, in groups by first character so that a look-up reads few of them.
groups = {}
for n in names:
    groups.setdefault(n[0], []).append(n)
out = ["/// Emoji shortcodes, as upstream's `resources/emojis.json` has them. Made by scripts/emojis.py.",
       'namespace codered', '',
       '/// The names that begin with `first`, each between a newline and a tab, then its emoji.',
       'pub fn emoji_group(first: u8) -> str {', '    match first {']
for first in sorted(groups):
    body = '\\n' + ''.join('%s\\t%s\\n' % (n, esc(table[n])) for n in groups[first])
    out.append('        %d => "%s"' % (ord(first), body))
out += ['        _ => ""', '    }', '}', '']
open(os.path.join(here, 'app/src/emoji_table.blood'), 'w', encoding='utf-8').write('\n'.join(out))
print(len(names), 'names')
