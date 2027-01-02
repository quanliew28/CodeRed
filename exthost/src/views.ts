/* Side panels that extensions add. The trees live here: which rows are open, what's under them, and
   which actions fit. CodeRed is sent plain rows to paint, and says what was pressed.

   To CodeRed: `codered/homes`, the panels with their views; `codered/tree`, the rows of one view.
   From it: `codered/watch`, the views that can be seen; `codered/press`, something done to a row. */
import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { URI } from '../base/common/uri.js';
import { ContextKeyExpr, ContextKeyExpression } from '../platform/contextkey/common/contextkey.js';
import { getCodiconFontCharacters } from '../base/common/codiconsUtil.js';
import '../base/common/codicons.js';
import { color, icon, newIcons } from './decorations.js';
import { watchWebviews, webviewViewMeta } from './webviews.js';

interface Glyph { letter?: number; font?: string; dark?: string; light?: string }
interface Action extends Glyph { command: string; title: string; group: string; order: number; when?: ContextKeyExpression }
interface View { id: string; name: string; tree: boolean; when?: ContextKeyExpression }
interface Home extends Glyph { id: string; title: string; views: View[] }
interface Tree { kids: Map<string, string[]>; items: Map<string, any>; turned: Map<string, boolean>; message?: string; title?: string; note?: string; badge?: number; pick?: string; due: Set<string>; busy: boolean; loaded: boolean; manual: boolean }
export interface Needs { note(method: string, params: object): void; host(name: string): any; wake(event: string): Promise<any>; run(id: string, args: any[]): Promise<any>; setting(key: string): any; fonts: string; log(text: string): void }

const MOST_ROWS = 5000, MOST_DEPTH = 40, TOP = '';
/** Places of VS Code's own that extensions add views to. Here they go in a panel named after the extension. */
const BUILT_IN = new Set(['explorer', 'scm', 'debug', 'test', 'remote']);

let homes: Home[] = []; let needs: Needs; let watched = new Set<string>(); let told = '';
const trees = new Map<string, Tree>(); const facts = new Map<string, any>(); const inTitle: Map<string, Action[]> = new Map(), onItem: Action[] = []; let anyTitle: Action[] = [];
const welcomes: { view: string; text: string; when?: ContextKeyExpression }[] = []; const commands = new Map<string, any>();

const list = (v: any): any[] => Array.isArray(v) ? v : v ? [v] : [];
const when = (t: any) => typeof t === 'string' && t ? ContextKeyExpr.deserialize(t) ?? ContextKeyExpr.false() : undefined;
const holds = (e: ContextKeyExpression | undefined, more: Record<string, any> = {}) => !e || e.evaluate({ getValue: (k: string) => (k in more ? more[k] : facts.has(k) ? facts.get(k) : k.startsWith('config.') ? needs.setting(k.slice(7)) : undefined) as any });
const letter = (id: string) => (getCodiconFontCharacters() as any)[id.replace(/~\w+$/, '')] as number | string | undefined;
export function codicon(id: string): number | undefined { let c: any = letter(id); for (let n = 0; typeof c === 'string' && n < 5; n++) { c = letter(c); } return typeof c === 'number' ? c : undefined; }

/** Icons that extensions bring in fonts of their own (`contributes.icons`). */
const own = new Map<string, { letter: number; font: string } | string>();
function addIcons(c: any, dir: string) {
	for (const [id, v] of Object.entries<any>(c.icons ?? {})) {
		const d = v?.default; if (typeof d === 'string') { own.set(id, d); continue; } if (typeof d?.fontPath !== 'string' || typeof d.fontCharacter !== 'string') { continue; }
		let font = path.join(dir, d.fontPath); const code = /^\\([\da-f]+)$/i.exec(d.fontCharacter); const letter = code ? parseInt(code[1], 16) : d.fontCharacter.codePointAt(0);
		if (letter && !path.relative(dir, font).startsWith('..')) { if (/\.woff2$/i.test(font)) { font = unpacked(font); } own.set(id, { letter, font }); }
	}
}
/** CodeRed can't read WOFF2, so such a font is unpacked once into a folder of ours. Returns where it will be. */
const unpacking = new Map<string, Promise<void>>();
function unpacked(font: string): string {
	let s: fs.Stats; try { s = fs.statSync(font); } catch { return font; } if (s.size > 4e6) { return font; }
	const to = path.join(needs.fonts, createHash('sha256').update(`${font}|${s.size}|${s.mtimeMs}`).digest('hex').slice(0, 32) + '.ttf');
	if (!fs.existsSync(to) && !unpacking.has(to)) {
		unpacking.set(to, (async () => {
			// What it's made with listens for every error in the process, and would end it.
			const heard = ['uncaughtException', 'unhandledRejection'].map(e => [e, process.listeners(e as any)] as const);
			const { default: unpack } = await import('wawoff2/decompress.js' as any);
			for (const [e, before] of heard) { for (const l of process.listeners(e as any)) { if (!before.includes(l)) { process.removeListener(e, l as any); } } }
			const made = await unpack(fs.readFileSync(font)); fs.mkdirSync(needs.fonts, { recursive: true }); const part = `${to}.${process.pid}`; fs.writeFileSync(part, made); fs.renameSync(part, to);
		})().catch(e => needs.log(`${font}: this font can't be read. ${e}`)).finally(() => { unpacking.delete(to); if (!unpacking.size) { layout(); } }));
	}
	return to;
}
/** What to draw for an icon's name: a letter, and its font when that isn't VS Code's. */
export function sign(id: string): Glyph { const o = own.get(id); return typeof o === 'object' ? o : { letter: codicon(o ?? id) }; }

/** An icon from a manifest: `$(name)`, a path, or one for each kind of theme. */
function glyph(v: any, dir: string): Glyph {
	if (typeof v === 'string') { const m = /^\$\(([\w~-]+)\)$/.exec(v.trim()); if (m) { return sign(m[1]); } const i = icon(path.join(dir, v)); return { dark: i, light: i }; }
	return v && typeof v === 'object' ? { dark: icon(typeof v.dark === 'string' ? path.join(dir, v.dark) : undefined), light: icon(typeof v.light === 'string' ? path.join(dir, v.light) : undefined) } : {};
}

/** Reads what `extensions` say of panels. `words` looks up a `%name%`. */
export function readViews(extensions: any[], given: Needs, folders: number, trusted: boolean) {
	needs = given; homes = []; onItem.length = 0; anyTitle = []; inTitle.clear(); welcomes.length = 0; commands.clear(); inPalette.clear();
	for (const [k, v] of Object.entries({ workspaceFolderCount: folders, workbenchState: folders ? 'folder' : 'empty', isWorkspaceTrusted: trusted, isLinux: process.platform === 'linux', isMac: process.platform === 'darwin', isWindows: process.platform === 'win32', isWeb: false })) { facts.set(k, v); }
	own.clear(); for (const e of extensions) { addIcons(e.contributes ?? {}, e.extensionLocation.fsPath); }
	for (const e of extensions) {
		try {
			const c = e.contributes ?? {}; const dir = e.extensionLocation.fsPath; const mine = new Map<string, Home>();
			for (const x of list(c.commands)) { if (typeof x?.command === 'string') { const full = wording(x.title), group = wording(x.category); commands.set(x.command, { name: group ? `${group}: ${full}` : full, title: wording(x.shortTitle ?? x.title), face: glyph(x.icon, dir), on: when(x.enablement) }); } }
			for (const place of Object.values<any>(c.viewsContainers ?? {})) { for (const x of list(place)) { if (x?.id) { mine.set(x.id, { id: x.id, title: wording(x.title) || x.id, ...glyph(x.icon, dir), views: [] }); } } }
			homes.push(...mine.values());
			for (const [at, all] of Object.entries<any>(c.views ?? {})) {
				let to = homes.find(h => h.id === at);
				if (!to) { if (!BUILT_IN.has(at)) { continue; } const id = `extension/${e.id}`; to = homes.find(h => h.id === id); if (!to) { const title = wording(e.displayName) || e.name; to = { id, title, letter: codicon('extensions'), views: [] }; homes.push(to); } }
				for (const x of list(all)) { if (x?.id && !to.views.some(v => v.id === x.id)) { to.views.push({ id: x.id, name: wording(x.name) || x.id, tree: x.type !== 'webview', when: when(x.when) }); } }
			}
			for (const x of list(c.viewsWelcome)) { if (x?.view && typeof x.contents === 'string') { welcomes.push({ view: x.view, text: x.contents, when: when(x.when) }); } }
			for (const x of list(c.menus?.commandPalette)) { if (typeof x?.command === 'string') { const was = inPalette.get(x.command); const w = when(x.when); if (was) { was.push(w); } else { inPalette.set(x.command, [w]); } } }
			for (const [where, to] of [['view/title', anyTitle], ['view/item/context', onItem]] as [string, Action[]][]) {
				for (const x of list(c.menus?.[where])) { if (typeof x?.command !== 'string') { continue; } const [group, order] = String(x.group ?? '').split('@'); const k = commands.get(x.command); to.push({ command: x.command, title: k?.title || x.command, ...(k?.face ?? {}), group, order: Number(order) || 0, when: when(x.when) }); }
			}
		} catch (e2) { needs.log(`${e.id}: its panels can't be read. ${e2}`); }
	}
	layout();
}
/** Titles can be `{ value, original }`, and `&&` marks a letter to press. */
const wording = (t: any): string => String((typeof t === 'object' && t ? t.value : t) ?? '').replace('&&', '');

const order = (a: Action, b: Action) => { const main = (g: string) => g.startsWith('navigation') ? 0 : 1; return main(a.group) - main(b.group) || a.group.localeCompare(b.group) || a.order - b.order || a.title.localeCompare(b.title); };
const fits = (all: Action[], more: Record<string, any>) => all.filter(a => holds(a.when, more) && holds(commands.get(a.command)?.on, more)).sort(order);
const face = (a: Action) => ({ command: a.command, title: a.title, letter: a.letter, font: a.font, dark: a.dark, light: a.light });
const drawn = (a: Action) => !!(a.letter || a.dark || a.light);
/** As upstream: those with a picture stand beside the title or the row, the others are in its menu. */
const split = (all: Action[], inline: (a: Action) => boolean) => ({ acts: all.filter(a => inline(a) && drawn(a)).map(face), more: all.filter(a => !inline(a) || !drawn(a)).map(face) });

/** What a view without rows says: a line of text, or a button or link. */
function greeting(view: string) {
	const out: { text: string; to?: string; main?: boolean }[] = [];
	for (const w of welcomes) {
		if (w.view !== view || !holds(w.when, { view })) { continue; }
		for (const line of w.text.split(/\r?\n/)) {
			const t = line.trim(); if (!t) { continue; } const lone = /^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/.exec(t);
			if (lone) { out.push({ text: plainly(lone[1]), to: lone[2], main: lone[2].startsWith('command:') }); continue; }
			out.push({ text: plainly(t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')) });
			for (const m of t.matchAll(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) { out.push({ text: plainly(m[1]), to: m[2] }); }
		}
	}
	return out.slice(0, 60);
}
export const plainly = (t: string) => t.replace(/\$\([\w~-]+\)\s*/g, '').replace(/[*`]/g, '').trim();

/** Splits status bar text into text spans and codicon glyphs, honoring escaped `\$(`. */
export function statusParts(text: string): { text?: string; letter?: number }[] {
	const out: { text?: string; letter?: number }[] = []; let buf = '';
	const push = () => { if (buf) { out.push({ text: buf }); buf = ''; } };
	for (let i = 0; i < text.length;) {
		if (text.startsWith('\\$(', i)) { buf += '$('; i += 3; continue; }
		if (text.startsWith('$(', i)) { const m = /^\$\(([\w-]+(?:~[\w-]+)?)\)/.exec(text.slice(i)); const c = m && codicon(m[1]); if (c) { push(); out.push({ letter: c }); i += m[0].length; continue; } }
		buf += text[i++];
	}
	push(); return out;
}

/** When each command that says so is in the command palette; the others always are. */
const inPalette = new Map<string, (ContextKeyExpression | undefined)[]>(); let toldCommands = '';
function palette() {
	const now = [...commands].filter(([id, c]) => c.name && holds(c.on) && (inPalette.get(id)?.some(w => holds(w)) ?? true)).map(([id, c]) => ({ id, name: c.name }));
	const text = JSON.stringify(now); if (text !== toldCommands) { toldCommands = text; needs.note('codered/commands', { commands: now }); }
}
/** Says which panels there are, including webview views. */
function layout() {
	palette();
	if (unpacking.size) { return; } // Once the fonts are there, or their icons would stay blank.
	const now = homes.map(h => ({ h, views: h.views.filter(v => holds(v.when)) })).filter(x => x.views.length > 0).map(({ h, views }) => ({
		id: h.id, title: h.title, letter: h.letter, font: h.font, dark: h.dark, light: h.light,
		views: views.map(v => {
			const meta = !v.tree ? webviewViewMeta(v.id) : undefined;
			const t = trees.get(v.id);
			return { id: v.id, name: meta?.title ?? t?.title ?? v.name, note: meta?.note ?? t?.note, badge: meta?.badge ?? t?.badge, tree: v.tree, ...split(fits(anyTitle, { view: v.id }), a => a.group.startsWith('navigation')), welcome: v.tree ? greeting(v.id) : [] };
		})
	}));
	const text = JSON.stringify(now); if (text === told) { return; } told = text; icons(); needs.note('codered/homes', { homes: now });
}
export function refreshViewMeta(_id: string) { again(); }
export function viewTitle(id: string): string | undefined { for (const h of homes) { for (const v of h.views) { if (v.id === id) { return v.name; } } } return undefined; }
const icons = () => { for (const i of newIcons()) { needs.note('codered/icon', i); } };

let waiting = false;
/** Something that conditions look at has changed. */
function again() { if (waiting) { return; } waiting = true; setTimeout(() => { waiting = false; layout(); for (const id of watched) { if (trees.get(id)?.loaded) { send(id); } } }, 50); }
export function setFact(key: any, value: any) { if (typeof key !== 'string' || (facts.has(key) && facts.get(key) === value)) { return; } facts.set(key, value); again(); }

const isOpen = (t: Tree, h: string) => t.turned.get(h) ?? t.items.get(h)?.collapsibleState === 2;
const nameOf = (i: any) => { const l = i.label?.label ?? i.label; return String((typeof l === 'object' ? l?.value : l) ?? (i.resourceUri ? path.posix.basename(URI.revive(i.resourceUri).path) : '')); };

/** Sends the rows of a view as they stand. */
function send(id: string) {
	const t = trees.get(id); if (!t) { return; } const rows: any[] = []; const kinds: any[] = []; const known = new Map<string, number>();
	const walk = (from: string, depth: number) => {
		for (const h of t.kids.get(from) ?? []) {
			if (rows.length >= MOST_ROWS) { return; } const i = t.items.get(h); if (!i) { continue; }
			const word = i.contextValue ?? ''; let kind = known.get(word);
			if (kind === undefined) { kind = kinds.length; known.set(word, kind); kinds.push(split(fits(onItem, { view: id, viewItem: word }), a => a.group.startsWith('inline'))); }
			const file = i.resourceUri && URI.revive(i.resourceUri); const theme = i.themeIcon; const asFile = theme ? theme.id === 'file' || theme.id === 'folder' : !i.icon && !i.iconDark;
			const tip = typeof i.tooltip === 'string' ? i.tooltip : i.tooltip?.value; const branch = i.collapsibleState > 0; const open = branch && isOpen(t, h);
			rows.push({ h, depth, name: nameOf(i), note: i.description === true ? (file ? path.posix.dirname(file.path) : '') : i.description || undefined, tip: tip ? plainly(tip).slice(0, 500) : undefined, open: branch ? open ? 2 : 1 : 0, kind,
				...(theme && !(asFile && file) ? sign(theme.id) : {}), tintDark: theme?.color && color(theme.color, 'dark'), tintLight: theme?.color && color(theme.color, 'light'), dark: icon(i.iconDark), light: icon(i.icon), file: asFile && file ? file.path : undefined, folder: theme ? theme.id === 'folder' : branch,
				check: i.checkbox ? i.checkbox.isChecked ? 2 : 1 : 0, does: !!i.command });
			if (open && depth < MOST_DEPTH) { walk(h, depth + 1); }
		}
	};
	walk(TOP, 0); icons(); needs.note('codered/tree', { view: id, rows, kinds, message: t.message, pick: t.pick, loaded: t.loaded }); t.pick = undefined;
}

/** Asks for what's under `from`, and under each row of it that's open. */
async function load(id: string, t: Tree, from: string, depth = 0): Promise<void> {
	let got: any; try { got = (await needs.host('ExtHostTreeViews').$getChildren(id, from === TOP ? undefined : [from]))?.[0]; } catch (e: any) { got = { message: e?.message ?? String(e) }; }
	if (trees.get(id) !== t) { return; }
	if (got && !Array.isArray(got)) { needs.log(`${id}: ${got.message}`); got = undefined; }
	const kids = (got ?? []).slice(1, MOST_ROWS + 1) as any[]; for (const k of kids) { t.items.set(k.handle, k); } t.kids.set(from, kids.map(k => k.handle));
	if (depth < MOST_DEPTH) { await Promise.all(kids.filter(k => k.collapsibleState > 0 && isOpen(t, k.handle)).map(k => load(id, t, k.handle, depth + 1))); }
}
/** Loads what's due, one pass at a time, so that a slow answer never overtakes a later one. */
async function fill(id: string) {
	const t = trees.get(id); if (!t || t.busy || !watched.has(id)) { return; } t.busy = true;
	try {
		while (t.due.size && watched.has(id) && trees.get(id) === t) {
			const from = [...t.due]; t.due.clear();
			if (from.includes(TOP)) { t.kids.clear(); t.items.clear(); await load(id, t, TOP); } else { await Promise.all(from.filter(h => t.items.has(h) && isOpen(t, h)).map(h => load(id, t, h))); }
			t.loaded = true; if (trees.get(id) === t) { send(id); }
		}
	} finally { t.busy = false; }
}

/** What the extension host asks of trees. */
export const treeServes: Record<string, (...a: any[]) => any> = {
	'MainThreadTreeViews.$registerTreeViewDataProvider': (id, options) => { trees.set(id, { kids: new Map(), items: new Map(), turned: new Map(), due: new Set([TOP]), busy: false, loaded: false, manual: !!options?.manuallyManageCheckboxes }); if (watched.has(id)) { needs.host('ExtHostTreeViews').$setVisible(id, true); void fill(id); } },
	'MainThreadTreeViews.$refresh': (id, items) => {
		const t = trees.get(id); if (!t) { return; } const some = items && Object.entries<any>(items);
		if (!some?.length) { t.due.add(TOP); } else { for (const [h, i] of some) { if (!t.items.has(h)) { continue; } t.items.set(h, i); t.kids.delete(h); t.due.add(h); } }
		return fill(id);
	},
	'MainThreadTreeViews.$reveal': async (id, info, options) => {
		const t = trees.get(id); if (!t || !info) { return; } for (const p of info.parentChain ?? []) { t.items.set(p.handle, t.items.get(p.handle) ?? p); t.turned.set(p.handle, true); }
		if (options?.expand) { t.turned.set(info.item.handle, true); } if (options?.select !== false) { t.pick = info.item.handle; }
		t.due.add(TOP); await fill(id);
	},
	'MainThreadTreeViews.$setMessage': (id, m) => { const t = trees.get(id); if (t) { t.message = plainly(typeof m === 'string' ? m : m?.value ?? '') || undefined; if (watched.has(id)) { send(id); } } },
	'MainThreadTreeViews.$setTitle': (id, title, note) => { const t = trees.get(id); if (t) { t.title = title; t.note = note; again(); } },
	'MainThreadTreeViews.$setBadge': (id, b) => { const t = trees.get(id); if (t) { t.badge = b?.value || undefined; again(); } },
	'MainThreadTreeViews.$disposeTree': id => { trees.delete(id); if (watched.has(id)) { needs.note('codered/tree', { view: id, rows: [], kinds: [], loaded: false }); } },
};

/** The views that can be seen now. */
export function watch(ids: string[]) {
	const now = new Set(ids); const H = needs.host('ExtHostTreeViews');
	for (const id of watched) { if (!now.has(id) && trees.has(id)) { H.$setVisible(id, false); } }
	const fresh = ids.filter(id => !watched.has(id)); watched = now;
	for (const id of fresh) { void needs.wake(`onView:${id}`); if (trees.has(id)) { H.$setVisible(id, true); if (trees.get(id)!.loaded) { send(id); } void fill(id); } }
	watchWebviews(ids);
}

/** Something was done in a view: `turn` a row open or shut, `pick` it, `check` it, or an action of it or of the view. */
export async function press(p: any) {
	const H = needs.host('ExtHostTreeViews');
	if (p.to) { const m = /^command:([^?]+)(?:\?(.*))?$/.exec(p.to); if (m) { let args: any = []; try { args = m[2] ? JSON.parse(decodeURIComponent(m[2])) : []; } catch { } await needs.run(m[1], list(args)); } return; }
	const t = trees.get(p.view); const i = p.row && t?.items.get(p.row);
	if (!p.row) { if (p.command) { await needs.run(p.command, trees.has(p.view) ? [{ $treeViewId: p.view, $focusedTreeItem: true, $selectedTreeItems: true }] : []); } return; }
	if (!t || !i) { return; }
	if (p.command) { await needs.run(p.command, [{ $treeViewId: p.view, $treeItemHandle: p.row }]); return; }
	if (p.what === 'turn') {
		const open = !isOpen(t, p.row); t.turned.set(p.row, open); H.$setExpanded(p.view, p.row, open);
		if (open && !t.kids.has(p.row)) { t.due.add(p.row); await fill(p.view); } else { send(p.view); }
	} else if (p.what === 'check' && i.checkbox) {
		i.checkbox = { ...i.checkbox, isChecked: !i.checkbox.isChecked }; H.$changeCheckboxState(p.view, [{ treeItemHandle: p.row, newState: i.checkbox.isChecked }]); send(p.view);
	} else if (p.what === 'pick') {
		H.$setSelectionAndFocus(p.view, [p.row], p.row); let c = i.command;
		if (!c && await H.$hasResolve(p.view)) { const r = await H.$resolve(p.view, p.row, { isCancellationRequested: false, onCancellationRequested: () => ({ dispose() { } }) } as any).catch(() => undefined); c = r?.command; }
		if (c && !(c.enablement && !holds(when(c.enablement)))) { await needs.run(c.id, c.arguments ?? []); }
	}
}
