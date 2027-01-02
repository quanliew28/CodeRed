/* What extensions draw in the text. Their styles are made for a web page; here they become plain looks
   that CodeRed paints, one for dark themes and one for light.

   A colour goes as names of theme colours, the first that the theme has winning, and then its value:
   "errorLens.errorForeground editorError.foreground #f14c4cff". */
import * as fs from 'fs';
import { createHash } from 'crypto';
import { URI } from '../base/common/uri.js';
import { Color } from '../base/common/color.js';
import { getColorRegistry } from '../platform/theme/common/colorRegistry.js';
import '../editor/common/core/editorColorRegistry.js';
import '../workbench/common/theme.js';

type Kind = 'dark' | 'light';
type Css = Record<string, any>;
interface Words { text: string; ink?: string; bg?: string; lead: number; trail: number; pad: number; radius: number; italic?: boolean; bold?: boolean; size?: number }
interface Face { bg?: string; ink?: string; border?: string; sides?: number; radius?: number; line?: string; wavy?: boolean; strike?: string; fade?: number; italic?: boolean; bold?: boolean; ruler?: string; before?: Words; after?: Words; icon?: string; iconSize?: string }

const known = new Map<string, any>();
const registry = getColorRegistry(); for (const c of registry.getColors()) { known.set(c.id, c.defaults); }
const dashed = new Map<string, string>([...known.keys()].map(k => [k.replaceAll('.', '-'), k]));
/** Colours that extensions add, from their package.json. */
export function addColors(list: any[]) {
	for (const c of Array.isArray(list) ? list : []) { if (typeof c?.id === 'string' && c.defaults && !known.has(c.id)) { known.set(c.id, c.defaults); dashed.set(c.id.replaceAll('.', '-'), c.id); } }
}

function plain(css: string): string | undefined {
	try { const c = Color.Format.CSS.parse(css.trim().toLowerCase().replace(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/, (_, r, g, b, a) => `rgba(${r}, ${g}, ${b}, ${a === undefined ? 1 : a.endsWith('%') ? parseFloat(a) / 100 : Number(a)})`)); return c ? Color.Format.CSS.formatHexA(c) : undefined; } catch { return undefined; }
}
function named(id: string, kind: Kind, names: string[] = []): string | undefined {
	if (names.includes(id) || names.length > 8) { return undefined; }
	names.push(id); const d = known.get(id); const v = d && typeof d === 'object' && ('dark' in d || 'light' in d) ? d[kind] : d;
	if (typeof v === 'string') { if (!v.startsWith('#')) { return named(v, kind, names); } const c = plain(v); return [...names, ...(c ? [c] : [])].join(' '); }
	// One worked out from others.
	const theme: any = { type: kind, getColor: (x: string) => registry.resolveDefaultColor(x, theme), defines: () => false };
	const c = registry.resolveDefaultColor(id, theme); return [...names, ...(c ? [Color.Format.CSS.formatHexA(c)] : [])].join(' ');
}
export function color(v: any, kind: Kind): string | undefined {
	if (v && typeof v === 'object') { return typeof v.id === 'string' && /^[\w.-]+$/.test(v.id) ? named(v.id, kind) : undefined; }
	if (typeof v !== 'string') { return undefined; }
	const asked = /^var\(\s*--vscode-([\w-]+)/.exec(v.trim()); if (asked) { const id = dashed.get(asked[1]); return id && named(id, kind); }
	return plain(v);
}

/** Lengths as hundredths of a letter's width, which is about half an em. */
const length = (t: string | undefined): number => { const m = /^(-?[\d.]+)(px|em|rem|ch|ex|%)?$/.exec(t?.trim() ?? ''); if (!m) { return 0; } const n = Number(m[1]); return Math.round(Math.max(0, Math.min(200, m[2] === 'ch' || m[2] === 'ex' ? n : m[2] === 'em' || m[2] === 'rem' ? n * 1.66 : m[2] === '%' ? 0 : n / 8.4)) * 100) || 0; };
/** The right and left of `margin` or `padding`. */
const sides = (t: any): [number, number] => { const p = typeof t === 'string' ? t.trim().split(/\s+/) : []; return [length(p[1] ?? p[0]), length(p[3] ?? p[1] ?? p[0])]; };
const words = (t: any) => typeof t === 'string' ? t.match(/[\w-]+\([^)]*\)|[^\s]+/g) ?? [] : [];

/** Some put whole style sheets after `textDecoration: none;`, which upstream passes on as they are. */
function spread(o: any): Css {
	const out: Css = { ...o };
	for (const k of ['textDecoration', 'border', 'color', 'margin', 'fontStyle', 'fontWeight']) {
		if (typeof out[k] !== 'string' || !out[k].includes(';')) { continue; }
		const [own, ...more] = out[k].split(';'); if (own.trim()) { out[k] = own.trim(); } else { delete out[k]; }
		for (const m of more) { const i = m.indexOf(':'); if (i > 0) { out[m.slice(0, i).trim().replace(/-(\w)/g, (_: string, c: string) => c.toUpperCase())] = m.slice(i + 1).replace('!important', '').trim(); } }
	}
	return out;
}
const italic = (c: Css) => /italic|oblique/.test(c.fontStyle ?? '') || undefined;
const bold = (c: Css) => c.fontWeight !== undefined && (/bold/.test(String(c.fontWeight)) || Number(c.fontWeight) >= 600) || undefined;

/** Text of an attachment goes on one row. */
function attached(o: any, kind: Kind): Words | undefined {
	if (!o) { return undefined; }
	const c = spread(o); const text = typeof c.contentText === 'string' ? c.contentText.replace(/[\r\n]+/g, ' ').replace(/[\u0000-\u001f]/g, ' ').slice(0, 2000) : ''; if (!text.trim() || c.display === 'none') { return undefined; }
	const [mr, ml] = sides(c.margin), [pr, pl] = sides(c.padding); const size = /^([\d.]+)(em|%|px)$/.exec(String(c.fontSize ?? '').trim());
	const fade = c.opacity === undefined ? 1 : Number(c.opacity); let ink = color(c.color, kind); if (fade < 1 && ink) { ink += ` *${Math.round(fade * 1000)}`; }
	return { text, ink, bg: color(c.backgroundColor ?? c.background, kind), lead: c.marginLeft !== undefined ? length(c.marginLeft) : ml, trail: c.marginRight !== undefined ? length(c.marginRight) : mr, pad: Math.max(pl, pr), radius: Math.round(parseFloat(c.borderRadius) || 0), italic: italic(c), bold: bold(c), size: size ? Math.round(Number(size[1]) * (size[2] === 'em' ? 1000 : size[2] === '%' ? 10 : 1000 / 14)) : undefined };
}

const MOST_ICON = 100_000; const held = new Map<string, string | undefined>(); let fresh: { id: string; data: string }[] = [];
/** Icons that `decorate` named for the first time. */
export const newIcons = () => { const out = fresh; fresh = []; return out; };
/** The name of a picture for the gutter, which is a file or a `data:` address. Anything elsewhere isn't fetched. */
export function icon(v: any): string | undefined {
	if (!v) { return undefined; }
	try {
		const u = typeof v === 'string' ? URI.file(v) : URI.revive(v); const from = u.toString(); if (held.has(from)) { return held.get(from); }
		let b: Buffer | undefined;
		if (u.scheme === 'file') { if (fs.statSync(u.fsPath).size <= MOST_ICON) { b = fs.readFileSync(u.fsPath); } }
		else if (u.scheme === 'data') {
			const all = u.path + (u.query ? '?' + u.query : '') + (u.fragment ? '#' + u.fragment : ''); const at = all.indexOf(','); const body = all.slice(at + 1);
			if (at > 0 && /^image\//.test(all)) { let text = body; try { text = decodeURIComponent(body); } catch { } b = /;base64$/.test(all.slice(0, at)) ? Buffer.from(body, 'base64') : Buffer.from(text); }
		}
		const id = b?.length && b.length <= MOST_ICON ? createHash('sha256').update(b).digest('hex').slice(0, 24) : undefined;
		if (id && ![...held.values()].includes(id)) { fresh.push({ id, data: b!.toString('base64') }); }
		held.set(from, id); return id;
	} catch { return undefined; }
}

function face(o: any, kind: Kind): Face {
	const c = spread(o); const f: Face = { bg: color(c.backgroundColor ?? c.background, kind), ink: color(c.color, kind), italic: italic(c), bold: bold(c), ruler: color(c.overviewRulerColor, kind), before: attached(c.before ?? c.beforeInjectedText, kind), after: attached(c.after ?? c.afterInjectedText, kind), icon: icon(c.gutterIconPath) };
	if (f.icon && typeof c.gutterIconSize === 'string' && /^[\d.]+(px|%)$/.test(c.gutterIconSize.trim())) { f.iconSize = c.gutterIconSize.trim(); }
	for (const k of ['border', 'outline']) {
		const all = words(c[k]); const style = c[k + 'Style'] ?? all.find((w: string) => /^(solid|dashed|dotted|double|none|hidden|groove|ridge|inset|outset)$/.test(w)); if (!style || /^(none|hidden)/.test(style)) { continue; }
		// Top, right, bottom, left, as bits.
		const wide = words(c[k + 'Width'] ?? all.find((w: string) => /^[\d.]+(px|em|rem)?$/.test(w)) ?? '1px').map((w: string) => parseFloat(w) > 0); if (!wide.length) { continue; }
		const on = [wide[0], wide[1] ?? wide[0], wide[2] ?? wide[0], wide[3] ?? wide[1] ?? wide[0]]; const bits = on.reduce((n, y, i) => n + (y ? 1 << i : 0), 0); if (!bits) { continue; }
		f.border = color(c[k + 'Color'], kind) ?? all.map((w: string) => color(w, kind)).find(Boolean) ?? f.ink ?? 'editor.foreground'; f.sides = bits; break;
	}
	if (c.borderRadius) { f.radius = Math.round(parseFloat(c.borderRadius) || 0); }
	const line = words(c.textDecoration ?? c.textDecorationLine); const ink = color(c.textDecorationColor, kind) ?? line.map((w: string) => color(w, kind)).find(Boolean) ?? f.ink ?? 'editor.foreground';
	if (line.includes('underline')) { f.line = ink; f.wavy = line.includes('wavy') || c.textDecorationStyle === 'wavy' || undefined; } if (line.includes('line-through')) { f.strike = ink; }
	if (c.opacity !== undefined && Number(c.opacity) < 1) { f.fade = Math.round(Math.max(0, Number(c.opacity)) * 1000); }
	return f;
}
const over = (a: any, b: any) => ({ ...a, ...b, before: a?.before || b?.before ? { ...a?.before, ...b?.before } : undefined, after: a?.after || b?.after ? { ...a?.after, ...b?.after } : undefined });
/** A kind's options with those of one place over them. Only what's attached can differ by place, as upstream. */
function look(type: any, own: any) {
	const of = (kind: Kind) => { const { light, dark, ...base } = type; let all = over(base, kind === 'dark' ? dark : light); if (own) { for (const o of [own, own[kind]]) { if (o) { all = over(all, { before: o.before, after: o.after }); } } } return face(all, kind); };
	return { dark: of('dark'), light: of('light'), whole: !!type.isWholeLine, lane: type.overviewRulerLane ?? 2 };
}

interface Mark { range: any; hover?: any }
const types = new Map<string, any>(); const drawn = new Map<string, Map<string, Mark[]>>();
export const addType = (key: string, options: any) => { types.set(key, options); };
/** Files that had some of a kind that's gone. */
export function dropType(key: string): string[] { types.delete(key); const out: string[] = []; for (const [uri, by] of drawn) { if (by.delete(key)) { out.push(uri); } } return out; }
export const forget = (uri: string) => { drawn.delete(uri); };
/** More than this of one kind in one file aren't drawn. */
const MOST = 20000;
/** What `codered/decorations` says: looks, and where each goes as line, character, line, character and look. */
export function decorate(uri: string, key: string, items: any[]) {
	const type = types.get(key); if (!type) { return undefined; }
	const looks: any[] = [], marks: number[][] = []; const seen = new Map<string, number>(); const kept: Mark[] = []; let bare = -1;
	for (const i of items.slice(0, MOST)) {
		const r = i.range; let n = bare;
		if (i.renderOptions || bare < 0) { const text = i.renderOptions ? JSON.stringify(i.renderOptions) : ''; n = seen.get(text) ?? -1; if (n < 0) { n = looks.length; looks.push(look(type, i.renderOptions)); seen.set(text, n); } if (!i.renderOptions) { bare = n; } }
		marks.push([r.startLineNumber - 1, r.startColumn - 1, r.endLineNumber - 1, r.endColumn - 1, n]); if (i.hoverMessage) { kept.push({ range: r, hover: i.hoverMessage }); }
	}
	const by = drawn.get(uri) ?? new Map(); drawn.set(uri, by); by.set(key, kept);
	return { uri, key, looks, marks };
}
export const hovers = (uri: string) => [...(drawn.get(uri)?.values() ?? [])].some(l => l.length > 0);
/** What decorations at a place say when pointed at; lines and columns count from one. */
export function hoverAt(uri: string, at: { lineNumber: number; column: number }): { texts: string[]; range?: any } {
	const texts: string[] = []; let range: any;
	for (const l of drawn.get(uri)?.values() ?? []) { for (const m of l) {
		const r = m.range; if (at.lineNumber < r.startLineNumber || at.lineNumber > r.endLineNumber || at.lineNumber === r.startLineNumber && at.column < r.startColumn || at.lineNumber === r.endLineNumber && at.column > r.endColumn) { continue; }
		range ??= r; for (const h of Array.isArray(m.hover) ? m.hover : [m.hover]) { const t = typeof h === 'string' ? h : h?.language ? '```' + h.language + '\n' + h.value + '\n```' : h?.value; if (t?.trim()) { texts.push(t); } }
	} }
	return { texts, range };
}
