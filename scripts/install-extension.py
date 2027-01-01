"""Install declarative contributions only. The editor never invokes this tool."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import zipfile


def profile_home(profile):
    root = os.getenv("CODERED_HOME")
    if root:
        home = Path(root)
    elif sys.platform == "darwin":
        home = Path.home() / "Library/Application Support/CodeRed"
    elif os.name == "nt":
        home = Path(os.environ["APPDATA"]) / "CodeRed"
    else:
        home = Path.home() / ".config/codered"
    if profile is None:
        return home
    raw = profile.encode()
    if not profile.strip() or profile.startswith("--") or len(raw) > 60:
        raise ValueError("Invalid profile name")
    return home / "profiles" / ("p" + "".join(f"-{b}" for b in raw))


def fetch(url, limit):
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "open-vsx.org":
        raise ValueError("Expected an Open VSX URL")
    with urllib.request.urlopen(url, timeout=30) as response:
        if not response.url.startswith("https://"):
            raise ValueError("Insecure redirect")
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Download exceeds size limit")
    return data


def download(identifier, version):
    if not re.fullmatch(r"[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+", identifier):
        raise ValueError("Expected publisher.name")
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.+_-]*", version):
        raise ValueError("Invalid version")
    publisher, name = identifier.split(".")
    meta = json.loads(fetch(f"https://open-vsx.org/api/{publisher}/{name}/{version}", 2_000_000))
    files = meta["files"]
    checksum = fetch(files["sha256"], 512).decode("ascii").strip().lower()
    blob = fetch(files["download"], 32_000_000)
    if hashlib.sha256(blob).hexdigest() != checksum:
        raise ValueError("Archive checksum mismatch")
    if version != "latest" and meta["version"] != version:
        raise ValueError("Unexpected registry version")
    return blob, meta["version"]


def resolve(base, path):
    """An archive's name for `path`, seen from the folder `base`. None when it leads outside."""
    if not isinstance(path, str) or not path or path.startswith("/") or "\\" in path or ":" in path:
        return None
    parts = []
    for part in (base.split("/") if base else []) + path.split("/"):
        if part == "..":
            if not parts:
                return None
            parts.pop()
        elif part not in ("", "."):
            parts.append(part)
    return "/".join(parts)


def icon_assets(folder, theme, base, read, number):
    """Copies the pictures and fonts an icon theme names, and points it at the copies."""
    copied = {}

    def copy(path, kinds):
        name = resolve(base, path)
        if name is None or not name.lower().endswith(kinds):
            return None
        if name not in copied:
            if len(copied) >= 8192:
                raise ValueError("Too many icons")
            try:
                data = read(name)
            except KeyError:
                return None
            copied[name] = f"asset-{number}-{len(copied)}.{name.rsplit('.', 1)[1].lower()}"
            (folder / copied[name]).write_bytes(data)
        return copied[name]

    definitions = theme.get("iconDefinitions", {})
    for key, entry in list(definitions.items()):
        if isinstance(entry, dict) and "iconPath" in entry:
            target = copy(entry["iconPath"], (".svg",))
            if target:
                entry["iconPath"] = target
            else:
                del definitions[key]
    for font in theme.get("fonts", []):
        sources = [(copy(s.get("path"), (".woff", ".ttf", ".otf")), s) for s in font.get("src", [])]
        font["src"] = [{**s, "path": target} for target, s in sources if target]


def stage(archive, folder, identifier, version, keybindings=False):
    remaining = 16_000_000

    def read(name):
        nonlocal remaining
        entry = archive.getinfo("extension/" + name)
        if entry.file_size >= 1_000_000 or entry.file_size > remaining:
            raise ValueError("Contribution exceeds size limit")
        remaining -= entry.file_size
        return archive.read(entry)

    manifest = json.loads(read("package.json"))
    if f"{manifest['publisher']}.{manifest['name']}".lower() != identifier.lower() or manifest["version"] != version:
        raise ValueError("Unexpected package identity or version")
    result = {k: manifest[k] for k in ("publisher", "name", "version", "license") if k in manifest}
    result["contributes"] = {}
    count = 0
    for kind, fields in (("themes", ("label", "id", "uiTheme")), ("snippets", ("language",)),
                         ("grammars", ("language", "scopeName")), ("iconThemes", ("id", "label"))):
        items = []
        for entry in manifest.get("contributes", {}).get(kind, []):
            path = entry["path"]
            if not path.endswith((".json", ".code-snippets")):
                continue
            if path.startswith("/") or "\\" in path or ":" in path or ".." in path.split("/"):
                raise ValueError("Invalid resource path")
            if count >= 512:
                raise ValueError("Too many contributions")
            data = read(path.removeprefix("./"))
            # Archive names never become filesystem paths.
            suffix = ".code-snippets" if path.endswith(".code-snippets") else ".json"
            target = f"asset-{count}{suffix}"
            if kind == "iconThemes":
                theme = json.loads(data)
                name = path.removeprefix("./")
                icon_assets(folder, theme, name.rpartition("/")[0], read, count)
                data = json.dumps(theme).encode()
            (folder / target).write_bytes(data)
            item = {key: entry[key] for key in fields if isinstance(entry.get(key), str)}
            item["path"] = target
            items.append(item)
            count += 1
        if items:
            result["contributes"][kind] = items
    if "grammars" in result["contributes"]:
        languages = manifest["contributes"].get("languages", [])
        result["contributes"]["languages"] = [
            {"id": entry["id"], "extensions": entry["extensions"]}
            for entry in languages if isinstance(entry.get("id"), str)
            and isinstance(entry.get("extensions"), list)
            and all(isinstance(ext, str) for ext in entry["extensions"])
        ]
    if keybindings:
        keys = manifest.get("contributes", {}).get("keybindings", [])
        if isinstance(keys, dict):
            keys = [keys]
        accepted = []
        for entry in keys:
            if not isinstance(entry, dict) or "args" in entry or "command" not in entry:
                continue
            accepted.append({k: entry[k] for k in ("key", "mac", "win", "linux", "command", "when")
                             if isinstance(entry.get(k), str)})
        if accepted:
            result["contributes"]["keybindings"] = accepted
            count += len(accepted)
    if not count:
        raise ValueError("No supported contributions selected. Keymaps require --keybindings.")
    for name in archive.namelist():
        if re.fullmatch(r"extension/(license|notice|copying)(\.(md|txt))?", name, re.I):
            leaf = name.split("/")[1]
            (folder / leaf).write_bytes(read(leaf))
    (folder / "package.json").write_text(json.dumps(result), encoding="utf-8")
    return count


def install(identifier, version, home, keybindings=False):
    packages = home / "extensions"
    target = packages / identifier.lower()
    if target.exists() or target.is_symlink():
        raise ValueError("Already installed. Move the existing package aside before replacing it.")
    blob, resolved = download(identifier, version)
    packages.mkdir(parents=True, exist_ok=True)
    temp = Path(tempfile.mkdtemp(prefix=".install-", dir=packages))
    try:
        with zipfile.ZipFile(io.BytesIO(blob)) as archive:
            count = stage(archive, temp, identifier, resolved, keybindings)
        temp.rename(target)
    except BaseException:
        shutil.rmtree(temp, ignore_errors=True)
        raise
    print(f"Installed {identifier} {resolved} ({count} contributions) in {target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("extension", help="Open VSX publisher.name")
    parser.add_argument("--version", default="latest")
    parser.add_argument("--profile")
    parser.add_argument("--keybindings", action="store_true",
                        help="Include shortcuts that can trigger built-in editor commands")
    args = parser.parse_args()
    try:
        install(args.extension, args.version, profile_home(args.profile), args.keybindings)
    except (ValueError, OSError, KeyError, TypeError, AttributeError, zipfile.BadZipFile, RuntimeError) as error:
        parser.error(str(error))

