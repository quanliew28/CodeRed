#!/usr/bin/env python3
"""Writes core/src/doc/habits_table.blood: what each language asks of Enter and of indentation, from
the language configurations of the VS Code commit that docs/UPSTREAM-AUDIT.md is about."""
import json, re, urllib.request

AT = "https://raw.githubusercontent.com/microsoft/vscode/2b340e82846db589c2575b1aee8aa9edb49c1479/extensions/"
# Our language ids, and the file with theirs.
FILES = [
    ("c cpp", "cpp/language-configuration.json"), ("python", "python/language-configuration.json"),
    ("javascript javascriptreact", "javascript/javascript-language-configuration.json"),
    ("typescript typescriptreact", "typescript-basics/language-configuration.json"),
    ("json", "json/language-configuration.json"), ("html", "html/language-configuration.json"),
    ("css", "css/language-configuration.json"), ("go", "go/language-configuration.json"),
    ("rust", "rust/language-configuration.json"), ("ruby", "ruby/language-configuration.json"),
    ("java", "java/language-configuration.json"), ("swift", "swift/language-configuration.json"),
    ("yaml", "yaml/language-configuration.json"), ("xml", "xml/xml.language-configuration.json"),
    ("scss", "scss/language-configuration.json"), ("less", "less/language-configuration.json"),
    ("objective-c objective-cpp", "objective-c/language-configuration.json"),
]

def plain(s):
    """JSON with comments and trailing commas, as JSON."""
    s = re.sub(r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*.*?\*/', lambda m: m.group(1) or "", s, flags=re.S)
    return json.loads(re.sub(r'("(?:\\.|[^"\\])*")|,(?=\s*[\]}])', lambda m: m.group(1) or "", s))

def pattern(p):
    if p is None: return ""
    flags = ""
    if isinstance(p, dict): flags = p.get("flags", ""); p = p["pattern"]
    # A class with nothing in it, which only JavaScript has, never fits.
    p = p.replace("[]?", "")
    return ("(?i)" if "i" in flags else "") + p

def lit(s): return '"' + s.replace("\\", "\\\\").replace('"', '\\"').replace("$", "$$").replace("\t", "\\t") + '"'

out = ["/// Made by scripts/habits.py from upstream's language configurations. Not to be changed by hand.", "namespace codered.core", "",
       "pub fn habits(language: str) -> Habits {", "    match language {"]
for ids, path in FILES:
    j = plain(urllib.request.urlopen(AT + path).read().decode())
    r = j.get("indentationRules", {})
    out.append("        " + " | ".join(lit(i) for i in ids.split()) + " => Habits {")
    for ours, theirs in [("more", "increaseIndentPattern"), ("less", "decreaseIndentPattern"), ("next", "indentNextLinePattern"), ("skip", "unIndentedLinePattern")]:
        if theirs in r: out.append(f"            {ours}: {lit(pattern(r[theirs]))}")
    rules = []
    for e in j.get("onEnterRules", []):
        a = e["action"]; f = []
        for ours, theirs in [("before", "beforeText"), ("after", "afterText"), ("previous", "previousLineText")]:
            if theirs in e: f.append(f"{ours}: {lit(pattern(e[theirs]))}")
        f.append("turn: ." + {"none": "Same", "indent": "Indent", "indentOutdent": "Both", "outdent": "Outdent"}[a["indent"]])
        if "appendText" in a: f.append("append: " + lit(a["appendText"]))
        if "removeText" in a: f.append(f"remove: {a['removeText']}")
        rules.append("                EnterRule { " + ", ".join(f) + " }")
    if rules: out += ["            enter: ["] + rules + ["            ]"]
    out.append("        }")
out += ["        _ => Habits {}", "    }", "}"]
open("core/src/doc/habits_table.blood", "w").write("\n".join(out) + "\n")
