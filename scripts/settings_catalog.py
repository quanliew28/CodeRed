#!/usr/bin/env python3
"""Writes app/src/settings_catalog.blood: upstream's type, default, choices and description of every
setting app/src/settings.blood reads, for the settings editor and the default settings.

    python3 -I scripts/settings_catalog.py <checkout of microsoft/vscode>

Run it again after adding a setting. The checkout is only read."""
import ast, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))

def load():
    """The extractor of scripts/settings.py, keeping descriptions and tags too."""
    source = open(os.path.join(HERE, 'settings.py'), encoding='utf-8').read()
    source = source[:source.index('\ndef main(')]
    keys = "('type', 'enum', 'minimum', 'maximum', 'scope', 'restricted', 'included')"
    assert keys in source
    source = source.replace(keys, "('type', 'enum', 'minimum', 'maximum', 'scope', 'restricted', 'included', 'description', 'markdownDescription', 'tags')")
    named = "if 'enum' in p: v['enum'] = text(t, *p['enum'])"
    assert named in source
    source = source.replace(named, "v.update({k: text(t, *p[k]) for k in ('type', 'description', 'markdownDescription', 'tags') if k in p})\n                    " + named)
    space = {'__file__': os.path.join(HERE, 'settings.py'), '__name__': 'settings'}
    exec(compile(source, 'settings.py', 'exec'), space)
    return space

def literal(d):
    """The value a default's source stands for, as JSON, when it's a plain one."""
    if d is None: return ''
    d = re.sub(r"^('[^']*')as.*$", r'\1', d.strip())
    if d in ('true', 'false', 'null'): return d
    try:
        v = ast.literal_eval(d.replace(':true', ':True').replace(':false', ':False'))
    except (ValueError, SyntaxError): return ''
    return json.dumps(v, ensure_ascii=False, separators=(', ', ': '))

def words(d):
    """The English of a `localize(key, "text")`."""
    if not d: return ''
    m = re.search(r'''localize2?\((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\{.*?\}),\s*('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")''', d)
    m = m or re.match(r'''('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")$''', d)
    if not m: return ''
    try: out = ast.literal_eval(m.group(1))
    except (ValueError, SyntaxError): return ''
    # What goes in the place of {0}, {1} and so on, where the source writes it out.
    rest, n = d[m.end():], 0
    while True:
        more = re.match(r'''\s*,\s*('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`$\\])*`)''', rest)
        if not more: break
        out = out.replace('{%d}' % n, more.group(1)[1:-1].replace('\\`', '`'))
        rest, n = rest[more.end():], n + 1
    out = re.sub(r'`#([\w.\-]+)#`', r'`\1`', out)
    return ' '.join(out.split())

def blood(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"').replace('$', '$$').replace('\n', '\\n').replace('\t', '\\t').replace('\r', '') + '"'

# Defaults the source gives by a name, read from where the name is declared: textModelDefaults.ts,
# fontInfo.ts, workbenchThemeService.ts, search.ts and the enums beside each registration. One that
# differs between systems is left out.
NAMED = {
    'EDITOR_MODEL_DEFAULTS.tabSize': '4', 'EDITOR_MODEL_DEFAULTS.insertSpaces': 'true', 'EDITOR_MODEL_DEFAULTS.detectIndentation': 'true',
    'EDITOR_MODEL_DEFAULTS.trimAutoWhitespace': 'true', 'EDITOR_MODEL_DEFAULTS.largeFileOptimizations': 'true',
    'EDITOR_MODEL_DEFAULTS.bracketPairColorizationOptions.enabled': 'true',
    'EDITOR_MODEL_DEFAULTS.bracketPairColorizationOptions.independentColorPoolPerBracketType': 'false',
    'EDITOR_FONT_DEFAULTS.fontWeight': '"normal"', 'EDITOR_FONT_DEFAULTS.lineHeight': '0', 'EDITOR_FONT_DEFAULTS.letterSpacing': '0',
    'DEFAULT_MAX_SEARCH_RESULTS': '20000', 'ThemeSettingDefaults.FILE_ICON_THEME': '"vs-seti"',
}

# Settings of our own, which upstream has no words for.
OURS = {
    'codered.extensions.runCode': ['boolean', 'false', '', 'user', 'Let installed extensions run their code, in folders you trust. It needs Bun. An extension can do anything you can on this computer.'],
    'editor.defaultFormatter': ['string', 'null', '', '', 'Defines a default formatter which takes precedence over all other formatter settings. Must be the identifier of an extension contributing a formatter.'],
}

def main(root):
    space = load()
    have = space['read_by_codered']()
    space['PREFIX'] = re.compile('^(?:' + '|'.join(re.escape(n) for n in sorted(have)) + ')$')
    up = space['upstream'](root)
    rows = []
    for name in sorted(have):
        v = up.get(name, {})
        kind = re.search(r"'(boolean|string|number|integer|array|object)'", v.get('type') or '')
        kind = kind.group(1) if kind else ''
        choices = []
        e = v.get('enum') or ''
        if e.startswith('['):
            choices = [a or b for a, b in re.findall(r"""'([^']*)'|"([^"]*)\"""", e)]
        default = literal(v.get('default')) or NAMED.get(v.get('default') or '', '')
        if not kind:
            if default in ('true', 'false'): kind = 'boolean'
            elif default.startswith('"'): kind = 'string'
            elif re.fullmatch(r'-?[\d.]+', default): kind = 'number'
            elif choices: kind = 'string'
        flags = []
        if 'advanced' in (v.get('tags') or ''): flags.append('advanced')
        if re.search(r'ConfigurationScope\.(APPLICATION|MACHINE)\b', v.get('scope') or '') or v.get('restricted'): flags.append('user')
        about = words(v.get('markdownDescription')) or words(v.get('description'))
        row = [name, kind, default, ','.join(choices), ','.join(flags), about]
        if name in OURS: row = [name] + OURS[name]
        assert not any('\t' in x or '\n' in x for x in row), row
        rows.append('\t'.join(row))
    out = ['/// Made by scripts/settings_catalog.py from upstream\'s own registrations; not by hand.',
           '/// A row is name, type, default as JSON, choices, flags and description, with tabs between.',
           'namespace codered', '',
           'pub const CATALOG: [str; %d] = [' % len(rows)]
    out += ['    %s,' % blood(r) for r in rows]
    out[-1] = out[-1][:-1]
    out += [']', '']
    open(os.path.join(HERE, '..', 'app/src/settings_catalog.blood'), 'w', encoding='utf-8', newline='\n').write('\n'.join(out))
    empty = lambda k: sum(1 for r in rows if not r.split('\t')[k])
    print(len(rows), 'settings;', empty(1), 'without a type,', empty(2), 'without a default,', empty(5), 'without a description')

if __name__ == '__main__': main(sys.argv[1])
