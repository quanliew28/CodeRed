#!/usr/bin/env python3
"""Writes app/src/grammars_table.blood, the grammars CodeRed carries, and their notices in
THIRD_PARTY_NOTICES.md, from a checkout of the VS Code commit that docs/UPSTREAM-AUDIT.md is about.

    git clone --filter=blob:none https://github.com/microsoft/vscode DIR && git -C DIR checkout 2b340e8
    python3 -I scripts/grammars.py DIR

Only reads DIR. Nothing in it is run."""
import json, pathlib, re, sys, zlib

COMMIT = "2b340e82846db589c2575b1aee8aa9edb49c1479"

# Who wrote what: the component in upstream's cgmanifest.json, then "extension/file" of its grammars.
# "" is VS Code's own, under the licence that THIRD_PARTY_NOTICES.md has already.
PACKS = {
    "mmims/language-batchfile": "bat/batchfile",
    "atom/language-clojure": "clojure/clojure",
    "atom/language-coffee-script": "coffeescript/coffeescript",
    "jeff-hykin/better-c-syntax": "cpp/c",
    "jeff-hykin/better-cpp-syntax": "cpp/cpp cpp/cpp.embedded.macro",
    "dotnet/csharp-tmLanguage": "csharp/csharp",
    "microsoft/vscode-css": "css/css",
    "dart-lang/dart-syntax-highlight": "dart/dart",
    "textmate/diff.tmbundle": "diff/diff",
    "language-docker": "docker/docker",
    "dotenv-org/dotenv-vscode": "dotenv/dotenv",
    "ionide/ionide-fsgrammar": "fsharp/fsharp",
    "textmate/git.tmbundle": "git-base/git-rebase",
    "walles/git-commit-message-plus": "git-base/git-commit",
    "go-syntax": "go/go",
    "textmate/groovy.tmbundle": "groovy/groovy",
    "daaain/Handlebars": "handlebars/Handlebars",
    "shaders-tmLanguage": "hlsl/hlsl shaderlab/shaderlab",
    "textmate/html.tmbundle": "html/html html/html-derivative",
    "textmate/ini.tmbundle": "ini/ini",
    "redhat-developer/vscode-java": "java/java",
    "microsoft/TypeScript-TmLanguage": "javascript/JavaScript javascript/JavaScriptReact typescript-basics/TypeScript typescript-basics/TypeScriptReact",
    "microsoft/vscode-JSON.tmLanguage": "json/JSON json/JSONC",
    "JuliaEditorSupport/atom-language-julia": "julia/julia",
    "jlelong/vscode-latex-basics": "latex/TeX latex/LaTeX latex/Bibtex",
    "language-less": "less/less",
    "vscode-logfile-highlighter": "log/log",
    "sumneko/lua.tmbundle": "lua/lua",
    "fadeevab/make.tmbundle": "make/make",
    "textmate/markdown.tmbundle": "",
    "microsoft/vscode-markdown-tm-grammar": "markdown-basics/markdown",
    "James-Yu/LaTeX-Workshop": "markdown-math/md-math markdown-math/md-math-block markdown-math/md-math-inline markdown-math/md-math-fence",
    "jeff-hykin/better-objc-syntax": "objective-c/objective-c",
    "jeff-hykin/better-objcpp-syntax": "objective-c/objective-c++",
    "textmate/perl.tmbundle": "perl/perl perl/perl6",
    "language-php": "php/php php/html",
    "PowerShell/EditorSyntax": "powershell/powershell",
    "davidrios/pug-tmbundle": "pug/pug",
    "MagicStack/MagicPython": "python/MagicPython python/MagicRegExp",
    "REditorSupport/vscode-R": "r/r",
    "dotnet/razor": "razor/cshtml",
    "trond-snekvik/vscode-rst": "restructuredtext/rst",
    "Shopify/ruby-lsp": "ruby/ruby",
    "rust-syntax": "rust/rust",
    "atom/language-sass": "scss/scss scss/sassdoc",
    "jeff-hykin/better-shell-syntax": "shellscript/shell-unix-bash",
    "microsoft/vscode-mssql": "sql/sql",
    "jtbandes/swift-tmlanguage": "swift/swift",
    "textmate/asp.vb.net.tmbundle": "vb/asp-vb-net",
    "atom/language-xml": "xml/xml xml/xsl",
    "RedCMD/YAML-Syntax-Highlighter": "yaml/yaml yaml/yaml-1.0 yaml/yaml-1.1 yaml/yaml-1.2 yaml/yaml-1.3 yaml/yaml-embedded",
    "": "git-base/ignore typescript-basics/jsdoc.js.injection typescript-basics/jsdoc.ts.injection",
}
# Apache-2.0 asks for the NOTICE file too, which upstream's notices leave out. This is moby's at
# the commit the grammar is from.
NOTICE = {"language-docker": """Docker
Copyright 2012-2017 Docker, Inc.

This product includes software developed at Docker, Inc. (https://www.docker.com)."""}
# Named in the notices though the grammar was rewritten since.
ALSO = ["textmate/markdown.tmbundle"]
NOBODY_READS = ["information_for_contributors", "version", "name", "fileTypes", "uuid", "$schema", "firstLineMatch",
                "foldingStartMarker", "foldingStopMarker", "foldingEndMarker", "keyEquivalent", "hideFromUser", "comment"]

def bare(v):
    """Without the authors' notes. A rule may be called "comment", so only text is dropped."""
    if isinstance(v, dict):
        return {k: bare(x) for k, x in v.items() if not (k in ("comment", "comments") and isinstance(x, (str, list)))}
    return [bare(x) for x in v] if isinstance(v, list) else v

def escaped(data):
    out = []
    for c in data:
        if c == 34 or c == 92 or c == 36 or c < 32 or c > 126: out.append("\\x%02x" % c)
        else: out.append(chr(c))
    return "".join(out)

def notices(upstream):
    """Upstream's ThirdPartyNotices.txt by the component each block is for."""
    text = (upstream / "ThirdPartyNotices.txt").read_text(encoding="utf-8").replace("\r\n", "\n")
    out = {}
    for block in re.split(r"\n-{40,}\n", text):
        block = block.strip()
        if block: out[block.split("\n")[0].split(" ")[0]] = block
    return out

def main():
    upstream, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent
    files, scopes, owners = {}, {}, {}
    for who, names in PACKS.items():
        for name in names.split():
            ext, stem = name.split("/", 1)
            path = upstream / "extensions" / ext / "syntaxes" / (stem + ".tmLanguage.json")
            grammar = json.loads(path.read_text(encoding="utf-8"))
            scope = grammar["scopeName"]
            assert scope not in files, scope
            files[scope] = {"scopeName": scope, **{k: v for k, v in bare(grammar).items() if k not in NOBODY_READS and k != "scopeName"}}
            owners.setdefault(who, []).append(scope)
    embedded, injected = [], []
    for manifest in sorted(upstream.glob("extensions/*/package.json")):
        for g in json.loads(manifest.read_text(encoding="utf-8")).get("contributes", {}).get("grammars", []):
            if g["scopeName"] not in files: continue
            for inner, language in g.get("embeddedLanguages", {}).items():
                embedded.append((g["scopeName"], inner, language))
            for target in g.get("injectTo", []):
                injected.append((target, g["scopeName"]))

    pack, index = bytearray(), []
    for scope in sorted(files):
        raw = json.dumps(files[scope], separators=(",", ":"), ensure_ascii=False).encode()
        squeeze = zlib.compressobj(9, zlib.DEFLATED, -15, 9)
        data = squeeze.compress(raw) + squeeze.flush()
        index.append((scope, len(pack), len(data), len(raw)))
        pack += data

    q = lambda s: json.dumps(s)
    out = ["/// Made by scripts/grammars.py from VS Code at %s." % COMMIT[:7],
           "/// Do not edit by hand. Each grammar is JSON, deflated on its own.", "namespace codered", "",
           "/// (scope, where it starts in `GRAMMAR_PACK`, bytes there, bytes of JSON)",
           "const GRAMMAR_INDEX: [(str, u64, u64, u64); %d] = [" % len(index)]
    out += ["    (%s, %d, %d, %d)" % (q(s), a, n, m) for s, a, n, m in index]
    out += ["]", "", "/// (grammar, a scope inside it, the language that scope is)",
            "const GRAMMAR_EMBEDDED: [(str, str, str); %d] = [" % len(embedded)]
    out += ["    (%s, %s, %s)" % tuple(map(q, e)) for e in embedded]
    out += ["]", "", "/// (scope of the grammar injected into, scope of the one that is)",
            "const GRAMMAR_INJECTED: [(str, str); %d] = [" % len(injected)]
    out += ["    (%s, %s)" % tuple(map(q, e)) for e in injected]
    out += ["]", "", 'const GRAMMAR_PACK: [u8; %d] = b"%s"' % (len(pack), escaped(pack)), ""]
    (here / "app/src/grammars_table.blood").write_text("\n".join(out), encoding="utf-8")

    theirs = notices(upstream)
    section = ["## TextMate grammars", "",
               "`app/src/grammars_table.blood` holds grammars from `extensions/*/syntaxes` of VS Code at commit %s, made smaller (notes removed, deflated). Those not named below are VS Code's own, under the licence above. The other notices are as VS Code's `ThirdPartyNotices.txt` has them." % COMMIT, ""]
    for who in PACKS:
        if not who or (who not in owners and who not in ALSO): continue
        block = theirs[who]
        section += ["### %s" % who, "", "Grammars: %s" % ", ".join("`%s`" % s for s in sorted(owners.get(who, []))) if who in owners else "Where the Markdown grammar came from.", "", "````text", block, "````", ""]
        if who in NOTICE: section += ["The NOTICE file that goes with it:", "", "````text", NOTICE[who], "````", ""]
    path = here / "THIRD_PARTY_NOTICES.md"
    text = path.read_text(encoding="utf-8")
    start, end = "<!-- grammars -->\n", "<!-- /grammars -->\n"
    body = start + "\n".join(section) + "\n" + end
    if start in text: text = text[:text.index(start)] + body + text[text.index(end) + len(end):]
    else: text = text.rstrip("\n") + "\n\n" + body
    path.write_text(text, encoding="utf-8")
    print("%d grammars, %d bytes of JSON in %d" % (len(index), sum(i[3] for i in index), len(pack)))

main()
