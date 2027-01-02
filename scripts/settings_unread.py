#!/usr/bin/env python3
"""Writes app/src/settings_unread.blood: the name and plain default of every setting of upstream's
that app/src/settings.blood doesn't read, so the default settings can list them as such.

    python3 -I scripts/settings_unread.py <checkout of microsoft/vscode>

Run it again after adding a setting. The checkout is only read."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))

def main(root):
    space = {'__file__': os.path.join(HERE, 'settings_catalog.py'), '__name__': 'catalog'}
    exec(compile(open(os.path.join(HERE, 'settings_catalog.py'), encoding='utf-8').read(), 'settings_catalog.py', 'exec'), space)
    got = space['load']()
    have = got['read_by_codered']()
    up = got['upstream'](root)
    rows = []
    for name in sorted(up):
        if name in have or not re.fullmatch(r'[A-Za-z0-9_.\-]+', name): continue
        rows.append(name + '\t' + space['literal'](up[name].get('default')))
    out = ['/// Made by scripts/settings_unread.py from upstream\'s own registrations; not by hand.',
           '/// A row is name and default as JSON, with a tab between; no default where it is made by code.',
           'namespace codered', '', 'pub const UNREAD: [str; %d] = [' % len(rows)]
    out += ['    ' + space['blood'](r) + ',' for r in rows]
    out += [']', '']
    with open(os.path.join(HERE, '..', 'app', 'src', 'settings_unread.blood'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(out))
    print(len(rows), 'settings')

main(sys.argv[1])
