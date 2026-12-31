#!/usr/bin/env python3
"""Writes core/src/encoding/tables.blood from Python's codecs, and from iconv for KOI8-RU."""
import subprocess, sys

SINGLE = {  # upstream's name: Python's
    "windows1252": "cp1252", "iso88591": "latin_1", "iso88593": "iso8859_3", "iso885915": "iso8859_15", "macroman": "mac_roman",
    "cp437": "cp437", "windows1256": "cp1256", "iso88596": "iso8859_6", "windows1257": "cp1257", "iso88594": "iso8859_4",
    "iso885914": "iso8859_14", "windows1250": "cp1250", "iso88592": "iso8859_2", "cp852": "cp852", "windows1251": "cp1251",
    "cp866": "cp866", "cp1125": "cp1125", "iso88595": "iso8859_5", "koi8r": "koi8_r", "koi8u": "koi8_u", "iso885913": "iso8859_13",
    "windows1253": "cp1253", "iso88597": "iso8859_7", "windows1255": "cp1255", "iso88598": "iso8859_8", "iso885910": "iso8859_10",
    "iso885916": "iso8859_16", "windows1254": "cp1254", "iso88599": "iso8859_9", "cp857": "cp857", "windows1258": "cp1258",
    "windows874": "cp874", "iso885911": "iso8859_11", "koi8ru": None, "koi8t": "koi8_t", "cp865": "cp865", "cp850": "cp850",
}

def one(raw, codec):
    if codec is None:
        got = subprocess.run(["iconv", "-f", "KOI8-RU", "-t", "UTF-8"], input=raw, capture_output=True)
        return got.stdout.decode() if got.returncode == 0 and got.stdout else None
    try: s = raw.decode(codec)
    except UnicodeDecodeError: return None
    return s if len(s) == 1 else None

def esc(s):
    out = ""
    for ch in s:
        o = ord(ch)
        if ch in '"\\$': out += {'"': '\\"', "\\": "\\\\", "$": "$$"}[ch]
        elif o < 0x20 or 0x7F <= o <= 0xA0 or o in (0xAD, 0xFFFD, 0xFEFF, 0xFFFE, 0xFFFF) or 0x2000 <= o <= 0x200F or 0x2028 <= o <= 0x202F or 0x2060 <= o <= 0x206F or 0x300 <= o <= 0x36F or 0x590 <= o <= 0x6FF or 0xE000 <= o <= 0xF8FF: out += "\\u{%X}" % o
        else: out += ch
    return out

def packed(chars):
    """Gaps become U+0001 and a character that is 32 more than their number."""
    out, gap = "", 0
    for c in chars + ["end"]:
        if c is None: gap += 1; continue
        if gap: out += "\x01" + chr(gap + 32); gap = 0
        if c != "end": out += c
    return out

def double(name, codec, leads, trails, prefix=b""):
    rows, first, odd = [], {}, []
    for l in leads:
        row = [one(prefix + bytes([l, t]), codec) for t in trails]
        for t, c in zip(trails, row):
            if c is not None and c not in first: first[c] = (l, t)
        rows.append(esc(packed(row)))
    # Where several places hold a character, the codec's own choice counts.
    for c, (l, t) in first.items():
        try: b = c.encode(codec)
        except UnicodeEncodeError: continue
        if len(b) == len(prefix) + 2 and b.startswith(prefix) and (b[-2], b[-1]) != (l, t): odd.append(c + chr(b[-2] + 0x100) + chr(b[-1] + 0x100))
    text = f"pub const {name}: [str; {len(rows)}] = [\n" + "".join(f'    "{r}"\n' for r in rows) + "]\n"
    if not prefix: text += f'pub const {name}_ODD: str = "{esc("".join(odd))}"\n'
    return text

def gb_ranges():
    """The four-byte part of GB18030 below U+10000: (place, code point) wherever a run begins."""
    out, last = [], None
    for n in range(39420):
        b = bytes([0x81 + n // 12600, 0x30 + n // 1260 % 10, 0x81 + n // 10 % 126, 0x30 + n % 10])
        c = one(b, "gb18030")
        at = ord(c) if c else None
        if at is not None and (last is None or at != last + 1): out.append((n, at))
        last = at
        if at is None: out.append((n, 0)); 
    clean = []
    for n, at in out:
        if at == 0 and clean and clean[-1][1] == 0: continue
        clean.append((n, at))
    return clean

out = ["/// Made by scripts/encodings.py. Bytes 128 to 255 of each encoding with one byte a character.", "namespace codered.core", ""]
out.append(f"pub const SINGLES: [(str, str); {len(SINGLE)}] = [")
for name, codec in SINGLE.items():
    chars = [one(bytes([b]), codec) for b in range(128, 256)]
    # What an encoding leaves open among the controls stays that control, so nothing is lost.
    chars = [c if c is not None else chr(b) if b < 0xA0 else "\uFFFD" for b, c in zip(range(128, 256), chars)]
    out.append(f'    ("{name}", "{esc("".join(chars))}")')
out.append("]\n")
full = list(range(0x40, 0xFF))
out.append("/// Encodings with two bytes a character: a row for each first byte, a character for each second.")
for name, codec in [("GBK", "gbk"), ("GB18030", "gb18030"), ("KOREAN", "cp949"), ("BIG5", "cp950"), ("HKSCS", "big5hkscs"), ("SJIS", "cp932")]:
    out.append(double(name, codec, range(0x81, 0xFF), full))
out.append(double("JIS", "euc_jp", range(0xA1, 0xFF), range(0xA1, 0xFF)))
out.append(double("JIS_MORE", "euc_jp", range(0xA1, 0xFF), range(0xA1, 0xFF), b"\x8f"))
r = gb_ranges()
out.append("/// Runs of GB18030's four-byte characters: where each begins, and its first code point; 0 for a gap.")
out.append(f"pub const GB_RUNS: [(u32, u32); {len(r)}] = [{', '.join(f'({a}, {b})' for a, b in r)}]\n")
open(sys.argv[1] if len(sys.argv) > 1 else "core/src/encoding/tables.blood", "w").write("\n".join(out))
