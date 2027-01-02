/* Webviews for extensions: `vscode.window.createWebviewPanel` and `vscode.window.registerWebviewViewProvider`.
   Handles `MainThreadWebviews`, `MainThreadWebviewPanels`, and `MainThreadWebviewViews`, parses HTML
   (with an isolated `node:vm` DOM + `acquireVsCodeApi()` runtime when `enableScripts` is true), enforces
   `localResourceRoots` and CSP, and sends plain structured blocks to CodeRed over `codered/...`. */
import * as fs from 'fs';
import * as path from 'path';
import * as vm from 'node:vm';
import { createHash } from 'crypto';
import { URI } from '../base/common/uri.js';
import { CancellationToken } from '../base/common/cancellation.js';
import { SerializableObjectWithBuffers } from '../workbench/services/extensions/common/proxyIdentifier.js';
import { deserializeWebviewMessage, serializeWebviewMessage } from '../workbench/api/common/extHostWebviewMessaging.js';
import { decodeAuthority } from '../workbench/contrib/webview/common/webview.js';
import { color, icon, newIcons } from './decorations.js';

export interface WebviewNeeds {
	note(method: string, params: object): void;
	host(name: string): any;
	run(id: string, args: any[]): Promise<any>;
	log(text: string): void;
	roots(): string[];
	extensionRoots(): string[];
	viewName(id: string): string | undefined;
	onViewMeta(id: string): void;
	sign(id: string): { letter?: number; font?: string };
}

interface HtmlNode {
	type: 'element' | 'text';
	tag?: string;
	attrs?: Record<string, string>;
	children?: HtmlNode[];
	text?: string;
	rawSvg?: string;
}

interface WebSpan {
	text: string;
	bold?: boolean;
	italic?: boolean;
	code?: boolean;
	strike?: boolean;
	link?: string;
	cmd?: string;
	fg?: string;
	bg?: string;
}

type WebBlock =
	| { kind: 'head'; level: number; anchor?: string; runs: WebSpan[] }
	| { kind: 'para'; anchor?: string; runs: WebSpan[] }
	| { kind: 'quote'; runs: WebSpan[] }
	| { kind: 'item'; depth: number; mark: string; runs: WebSpan[] }
	| { kind: 'code'; lang: string; text: string }
	| { kind: 'rule' }
	| { kind: 'table'; rows: string[][] }
	| { kind: 'image'; src: string; alt: string; w: number; h: number; note?: string }
	| { kind: 'button'; id: string; text: string; primary?: boolean; disabled?: boolean }
	| { kind: 'input'; id: string; inputType: string; value: string; placeholder?: string; label?: string; checked?: boolean; disabled?: boolean }
	| { kind: 'textarea'; id: string; value: string; placeholder?: string; disabled?: boolean }
	| { kind: 'select'; id: string; value: string; options: string[]; disabled?: boolean };

interface WebviewVm {
	context: vm.Context;
	document: any;
	window: any;
	timers: Set<any>;
	intervals: Set<any>;
	nodes: Map<string, any>;
	syncTimer?: any;
	disposed: boolean;
}

interface WebviewEntry {
	handle: string;
	kind: 'panel' | 'view';
	viewType: string;
	title: string;
	description?: string;
	badge?: number;
	extensionLocation: URI;
	options: any;
	panelOptions: any;
	serializeBuffers: boolean;
	html: string;
	disposed: boolean;
	active: boolean;
	visible: boolean;
	column: number;
	state: any;
	vm?: WebviewVm;
	nodeMap: Map<string, { tag: string; attrs: Record<string, string>; label?: string }>;
}

const MOST_RESOURCE_BYTES = 2_000_000;
const MOST_BLOCKS = 2000;
const MOST_TEXT = 400_000;
const VM_TIMEOUT_MS = 500;

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW_TAGS = new Set(['script', 'style', 'textarea', 'title']);
const SKIP_TAGS = new Set(['head', 'script', 'style', 'template', 'title', 'meta', 'link', 'base']);

let needs: WebviewNeeds;
let nextHandle = 1;
const entries = new Map<string, WebviewEntry>();
const viewProviders = new Map<string, { extension: any; options: { retainContextWhenHidden?: boolean; serializeBuffersForPostMessage: boolean } }>();
const serializers = new Map<string, { serializeBuffersForPostMessage: boolean }>();
const savedStates = new Map<string, any>();
const watchedViews = new Set<string>();
const sentIcons = new Set<string>();

export function readyWebviews(given: WebviewNeeds) {
	needs = given;
}

export function clearWebviews() {
	for (const e of entries.values()) {
		disposeVm(e);
		e.disposed = true;
	}
	entries.clear();
	viewProviders.clear();
	serializers.clear();
	watchedViews.clear();
	sentIcons.clear();
}

export function webviewViewMeta(viewId: string): { title?: string; note?: string; badge?: number } | undefined {
	for (const e of entries.values()) {
		if (e.kind === 'view' && e.viewType === viewId && !e.disposed) {
			return { title: e.title || undefined, note: e.description, badge: e.badge };
		}
	}
	return undefined;
}

// --- HTML decoding, entities, and tokenizer -----------------------------------------------------

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '\u2014', ndash: '\u2013', hellip: '\u2026', copy: '\u00a9', reg: '\u00ae', trade: '\u2122', laquo: '\u00ab', raquo: '\u00bb', bull: '\u2022', middot: '\u00b7',
};

export function decodeEntities(text: string): string {
	return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, name: string) => {
		const low = name.toLowerCase();
		if (low in NAMED_ENTITIES) { return NAMED_ENTITIES[low]; }
		if (low.startsWith('#x')) {
			const code = parseInt(low.slice(2), 16);
			return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code < 0xe000) ? String.fromCodePoint(code) : m;
		}
		if (low.startsWith('#')) {
			const code = parseInt(low.slice(1), 10);
			return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code < 0xe000) ? String.fromCodePoint(code) : m;
		}
		return m;
	});
}

function parseAttrs(raw: string): Record<string, string> {
	const attrs: Record<string, string> = {};
	let i = 0;
	while (i < raw.length) {
		while (i < raw.length && /\s/.test(raw[i])) { i++; }
		if (i >= raw.length || raw[i] === '/') { break; }
		const start = i;
		while (i < raw.length && !/[\s=/>]/.test(raw[i])) { i++; }
		const name = raw.slice(start, i).toLowerCase();
		if (!name) { i++; continue; }
		while (i < raw.length && /\s/.test(raw[i])) { i++; }
		if (raw[i] === '=') {
			i++;
			while (i < raw.length && /\s/.test(raw[i])) { i++; }
			let val = '';
			if (raw[i] === '"' || raw[i] === "'") {
				const q = raw[i++];
				const vs = i;
				while (i < raw.length && raw[i] !== q) { i++; }
				val = raw.slice(vs, i);
				if (raw[i] === q) { i++; }
			} else {
				const vs = i;
				while (i < raw.length && !/[\s>]/.test(raw[i])) { i++; }
				val = raw.slice(vs, i);
			}
			attrs[name] = decodeEntities(val);
		} else {
			attrs[name] = '';
		}
	}
	return attrs;
}

function parseHtml(html: string): HtmlNode[] {
	const root: HtmlNode = { type: 'element', tag: '#root', attrs: {}, children: [] };
	const stack: HtmlNode[] = [root];
	const pushText = (t: string) => {
		if (!t) { return; }
		const top = stack[stack.length - 1];
		const last = top.children![top.children!.length - 1];
		if (last && last.type === 'text') { last.text = (last.text ?? '') + t; } else { top.children!.push({ type: 'text', text: t }); }
	};
	let i = 0;
	while (i < html.length) {
		const lt = html.indexOf('<', i);
		if (lt < 0) { pushText(decodeEntities(html.slice(i))); break; }
		if (lt > i) { pushText(decodeEntities(html.slice(i, lt))); }
		if (html.startsWith('<!--', lt)) {
			const end = html.indexOf('-->', lt + 4);
			i = end < 0 ? html.length : end + 3;
			continue;
		}
		if (html.startsWith('<!', lt) || html.startsWith('<?', lt)) {
			const end = html.indexOf('>', lt + 2);
			i = end < 0 ? html.length : end + 1;
			continue;
		}
		const gt = findTagEnd(html, lt + 1);
		if (gt < 0) { pushText(decodeEntities(html.slice(lt))); break; }
		const inside = html.slice(lt + 1, gt).trim();
		i = gt + 1;
		if (!inside) { continue; }
		if (inside.startsWith('/')) {
			const closeTag = inside.slice(1).trim().toLowerCase().split(/\s/)[0];
			for (let k = stack.length - 1; k > 0; k--) {
				if (stack[k].tag === closeTag) { stack.length = k; break; }
			}
			continue;
		}
		const selfClose = inside.endsWith('/');
		const body = selfClose ? inside.slice(0, -1).trim() : inside;
		const space = body.search(/[\s/]/);
		const tag = (space < 0 ? body : body.slice(0, space)).toLowerCase();
		const attrs = space < 0 ? {} : parseAttrs(body.slice(space + 1));
		if (tag === 'svg' && !selfClose) {
			const end = findMatchingClose(html, i, 'svg');
			const rawSvg = html.slice(lt, end);
			stack[stack.length - 1].children!.push({ type: 'element', tag: 'svg', attrs, children: [], rawSvg });
			i = end;
			continue;
		}
		const node: HtmlNode = { type: 'element', tag, attrs, children: [] };
		stack[stack.length - 1].children!.push(node);
		if (!selfClose && RAW_TAGS.has(tag)) {
			const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
			const rest = html.slice(i);
			const m = closeRe.exec(rest);
			const rawText = m ? rest.slice(0, m.index) : rest;
			if (rawText) { node.children!.push({ type: 'text', text: tag === 'script' || tag === 'style' ? rawText : decodeEntities(rawText) }); }
			i = m ? i + m.index + m[0].length : html.length;
			continue;
		}
		if (!selfClose && !VOID_TAGS.has(tag)) {
			stack.push(node);
		}
	}
	return root.children!;
}

function findTagEnd(html: string, from: number): number {
	let quote: string | undefined;
	for (let i = from; i < html.length; i++) {
		const ch = html[i];
		if (quote) { if (ch === quote) { quote = undefined; } }
		else if (ch === '"' || ch === "'") { quote = ch; }
		else if (ch === '>') { return i; }
	}
	return -1;
}

function findMatchingClose(html: string, from: number, tag: string): number {
	let depth = 1;
	const re = new RegExp(`</?${tag}\\b`, 'gi');
	re.lastIndex = from;
	let m: RegExpExecArray | null;
	while ((m = re.exec(html))) {
		const gt = findTagEnd(html, m.index + 1);
		if (gt < 0) { return html.length; }
		if (m[0].startsWith('</')) {
			depth--;
			if (depth === 0) { return gt + 1; }
		} else if (!html.slice(m.index, gt).trim().endsWith('/')) {
			depth++;
		}
		re.lastIndex = gt + 1;
	}
	return html.length;
}

// --- Security: localResourceRoots, path traversal, CSP, command URIs ----------------------------

function effectiveRoots(entry: WebviewEntry): string[] {
	const given = entry.options?.localResourceRoots;
	const out: string[] = [];
	const list = Array.isArray(given) ? given : [...needs.roots().map(f => URI.file(f)), entry.extensionLocation];
	for (const r of list) {
		try {
			const u = URI.revive(r);
			if (u.scheme !== 'file') { continue; }
			out.push(fs.realpathSync(u.fsPath));
		} catch { }
	}
	return out;
}

export function isPathWithinRoots(targetPath: string, roots: string[]): boolean {
	if (!targetPath || targetPath.includes('\0')) { return false; }
	let realTarget: string;
	try { realTarget = fs.realpathSync(targetPath); } catch { return false; }
	for (const root of roots) {
		const rel = path.relative(root, realTarget);
		if (rel === '' || (!rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel))) {
			return true;
		}
	}
	return false;
}

type ResolvedResource =
	| { kind: 'local'; fsPath: string; data: Buffer }
	| { kind: 'data'; data: Buffer }
	| { kind: 'remote'; url: string }
	| { kind: 'blocked'; reason: string };

function decodeWebviewResourceUri(rawUrl: string): string | undefined {
	try {
		if (rawUrl.startsWith('vscode-resource:') || rawUrl.startsWith('vscode-webview-resource:')) {
			const u = URI.parse(rawUrl);
			return decodeURIComponent(u.fsPath);
		}
		const parsed = new URL(rawUrl);
		if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || !parsed.hostname.endsWith('.vscode-resource.vscode-cdn.net')) {
			return undefined;
		}
		const prefix = parsed.hostname.slice(0, -'.vscode-resource.vscode-cdn.net'.length);
		const plus = prefix.indexOf('+');
		const scheme = plus >= 0 ? prefix.slice(0, plus) : prefix;
		if (scheme !== 'file') { return undefined; }
		const auth = plus >= 0 ? decodeAuthority(prefix.slice(plus + 1)) : '';
		const uri = URI.from({ scheme: 'file', authority: auth, path: decodeURIComponent(parsed.pathname) });
		return uri.fsPath;
	} catch {
		return undefined;
	}
}

export function resolveWebviewResource(rawUrl: string, entry: WebviewEntry, baseHref?: string): ResolvedResource {
	const trimmed = (rawUrl ?? '').trim();
	if (!trimmed || trimmed.includes('\0')) { return { kind: 'blocked', reason: 'invalid url' }; }
	if (/^data:image\//i.test(trimmed)) {
		const comma = trimmed.indexOf(',');
		if (comma < 0) { return { kind: 'blocked', reason: 'malformed data url' }; }
		const meta = trimmed.slice(0, comma);
		const body = trimmed.slice(comma + 1);
		try {
			const data = /;base64$/i.test(meta) ? Buffer.from(body, 'base64') : Buffer.from(decodeURIComponent(body), 'utf8');
			if (data.length > MOST_RESOURCE_BYTES) { return { kind: 'blocked', reason: 'image too large' }; }
			return { kind: 'data', data };
		} catch { return { kind: 'blocked', reason: 'bad data url' }; }
	}
	let url = trimmed;
	if (!/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('//')) {
		if (!baseHref) { return { kind: 'blocked', reason: 'relative url without base' }; }
		try { url = new URL(url, baseHref).href; } catch { return { kind: 'blocked', reason: 'bad relative url' }; }
	}
	const localFs = decodeWebviewResourceUri(url);
	if (localFs !== undefined) {
		const roots = effectiveRoots(entry);
		if (!isPathWithinRoots(localFs, roots)) {
			return { kind: 'blocked', reason: 'outside localResourceRoots' };
		}
		try {
			const real = fs.realpathSync(localFs);
			const st = fs.statSync(real);
			if (!st.isFile() || st.size > MOST_RESOURCE_BYTES) { return { kind: 'blocked', reason: 'not a readable file' }; }
			return { kind: 'local', fsPath: real, data: fs.readFileSync(real) };
		} catch {
			return { kind: 'blocked', reason: 'file not found' };
		}
	}
	if (/^https?:\/\//i.test(url)) {
		return { kind: 'remote', url };
	}
	return { kind: 'blocked', reason: 'unsupported scheme' };
}

function registerImageBytes(data: Buffer): string | undefined {
	if (!data.length || data.length > MOST_RESOURCE_BYTES) { return undefined; }
	const id = createHash('sha256').update(data).digest('hex').slice(0, 24);
	if (!sentIcons.has(id)) {
		sentIcons.add(id);
		needs.note('codered/icon', { id, data: data.toString('base64') });
	}
	return id;
}

function commandAllowed(cmdId: string, enableCommandUris: boolean | string[] | undefined): boolean {
	if (enableCommandUris === true) { return true; }
	if (Array.isArray(enableCommandUris)) { return enableCommandUris.includes(cmdId); }
	return false;
}

function parseCsp(nodes: HtmlNode[]): { scriptSrc?: string[] } {
	const out: { scriptSrc?: string[] } = {};
	const walk = (list: HtmlNode[]) => {
		for (const n of list) {
			if (n.type !== 'element') { continue; }
			if (n.tag === 'meta' && (n.attrs?.['http-equiv'] ?? '').toLowerCase() === 'content-security-policy') {
				const content = n.attrs?.content ?? '';
				let defSrc: string[] | undefined;
				for (const part of content.split(';')) {
					const tokens = part.trim().split(/\s+/).filter(Boolean);
					if (!tokens.length) { continue; }
					const dir = tokens[0].toLowerCase();
					if (dir === 'script-src') { out.scriptSrc = tokens.slice(1); }
					else if (dir === 'default-src') { defSrc = tokens.slice(1); }
				}
				if (!out.scriptSrc && defSrc) { out.scriptSrc = defSrc; }
			}
			if (n.children?.length) { walk(n.children); }
		}
	};
	walk(nodes);
	return out;
}

function scriptAllowedByCsp(csp: { scriptSrc?: string[] }, attrs: Record<string, string>, isExternal: boolean): boolean {
	if (!csp.scriptSrc) { return true; }
	const s = csp.scriptSrc;
	if (s.includes("'none'")) { return false; }
	if (attrs.nonce && s.includes(`'nonce-${attrs.nonce}'`)) { return true; }
	if (isExternal) {
		return s.some(t => t === "'self'" || t === '*' || t === 'https:' || t.includes('vscode-cdn.net'));
	}
	return s.includes("'unsafe-inline'") || s.includes('*');
}

// --- Lightweight isolated DOM + acquireVsCodeApi() runtime --------------------------------------

function disposeVm(entry: WebviewEntry) {
	const v = entry.vm;
	if (!v) { return; }
	v.disposed = true;
	if (v.syncTimer) { clearTimeout(v.syncTimer); v.syncTimer = undefined; }
	for (const t of v.timers) { clearTimeout(t); }
	for (const t of v.intervals) { clearInterval(t); }
	v.timers.clear();
	v.intervals.clear();
	entry.vm = undefined;
}

function findBaseHref(nodes: HtmlNode[]): string | undefined {
	const walk = (list: HtmlNode[]): string | undefined => {
		for (const n of list) {
			if (n.type !== 'element') { continue; }
			if (n.tag === 'base' && n.attrs?.href) { return n.attrs.href; }
			if (n.children?.length) { const found = walk(n.children); if (found) { return found; } }
		}
		return undefined;
	};
	return walk(nodes);
}

function createDomRuntime(entry: WebviewEntry, initialNodes: HtmlNode[], baseHref?: string) {
	disposeVm(entry);
	let nextId = 1;
	const nodeRegistry = new Map<string, any>();

	const scheduleSync = () => {
		const v = entry.vm;
		if (!v || v.disposed || v.syncTimer) { return; }
		v.syncTimer = setTimeout(() => {
			if (!v.disposed) {
				v.syncTimer = undefined;
				emitRendered(entry, serializeDomTree(v.document.body ?? v.document.documentElement, entry, baseHref), v.document.title || undefined);
			}
		}, 10);
	};

	const listeners = new WeakMap<any, Map<string, Set<Function>>>();
	const addListener = (target: any, type: string, fn: any) => {
		if (typeof fn !== 'function') { return; }
		let map = listeners.get(target);
		if (!map) { map = new Map(); listeners.set(target, map); }
		let set = map.get(type);
		if (!set) { set = new Set(); map.set(type, set); }
		set.add(fn);
	};
	const removeListener = (target: any, type: string, fn: any) => {
		listeners.get(target)?.get(type)?.delete(fn);
	};
	const dispatch = (target: any, evt: any) => {
		if (!evt.target) { evt.target = target; }
		let cur = target;
		while (cur) {
			evt.currentTarget = cur;
			const prop = cur[`on${evt.type}`];
			if (typeof prop === 'function') { try { prop.call(cur, evt); } catch (e) { needs.log(`webview handler error: ${e}`); } }
			const set = listeners.get(cur)?.get(evt.type);
			if (set) {
				for (const fn of [...set]) {
					try { fn.call(cur, evt); } catch (e) { needs.log(`webview listener error: ${e}`); }
				}
			}
			if (!evt.bubbles || evt._stopped) { break; }
			cur = cur.parentNode ?? (cur === doc ? win : null);
		}
		return !evt.defaultPrevented;
	};

	const makeEvent = (type: string, init: any = {}) => ({
		type, bubbles: init.bubbles ?? true, cancelable: init.cancelable ?? true, defaultPrevented: false, _stopped: false,
		target: null, currentTarget: null, ...init,
		preventDefault() { if (this.cancelable) { this.defaultPrevented = true; } },
		stopPropagation() { this._stopped = true; },
	});

	const matchSimple = (el: any, sel: string): boolean => {
		if (!el || el.nodeType !== 1) { return false; }
		let rest = sel.trim();
		if (!rest || rest === '*') { return true; }
		const tagM = /^[a-z0-9_-]+/i.exec(rest);
		if (tagM) { if (el.tagName.toLowerCase() !== tagM[0].toLowerCase()) { return false; } rest = rest.slice(tagM[0].length); }
		while (rest.length) {
			if (rest.startsWith('#')) {
				const m = /^#([a-z0-9_-]+)/i.exec(rest); if (!m || el.id !== m[1]) { return false; } rest = rest.slice(m[0].length);
			} else if (rest.startsWith('.')) {
				const m = /^\.([a-z0-9_-]+)/i.exec(rest); if (!m || !el.classList.contains(m[1])) { return false; } rest = rest.slice(m[0].length);
			} else if (rest.startsWith('[')) {
				const m = /^\[([a-z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/i.exec(rest);
				if (!m) { return false; }
				const attr = m[1].toLowerCase();
				if (!(attr in el._attrs)) { return false; }
				const want = m[2] ?? m[3] ?? m[4];
				if (want !== undefined && el._attrs[attr] !== want) { return false; }
				rest = rest.slice(m[0].length);
			} else { return false; }
		}
		return true;
	};

	const matchesSelector = (el: any, selector: string): boolean => {
		for (const group of selector.split(',')) {
			const parts = group.trim().split(/\s+/).filter(Boolean);
			if (!parts.length) { continue; }
			if (!matchSimple(el, parts[parts.length - 1])) { continue; }
			let cur = el.parentNode;
			let ok = true;
			for (let k = parts.length - 2; k >= 0; k--) {
				while (cur && !matchSimple(cur, parts[k])) { cur = cur.parentNode; }
				if (!cur) { ok = false; break; }
				cur = cur.parentNode;
			}
			if (ok) { return true; }
		}
		return false;
	};

	const makeNode = (nodeType: number, tag = '', text = ''): any => {
		const nid = `n${nextId++}`;
		const el: any = {
			nodeType,
			_nid: nid,
			tagName: tag.toUpperCase(),
			nodeName: nodeType === 3 ? '#text' : tag.toUpperCase(),
			_attrs: {} as Record<string, string>,
			_children: [] as any[],
			_text: text,
			_value: undefined as string | undefined,
			_checked: undefined as boolean | undefined,
			parentNode: null as any,
			style: {} as Record<string, string>,
			get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; },
			get childNodes() { return [...this._children]; },
			get children() { return this._children.filter((c: any) => c.nodeType === 1); },
			get firstChild() { return this._children[0] ?? null; },
			get lastChild() { return this._children[this._children.length - 1] ?? null; },
			get firstElementChild() { return this.children[0] ?? null; },
			get nextSibling() { if (!this.parentNode) { return null; } const idx = this.parentNode._children.indexOf(this); return idx >= 0 ? this.parentNode._children[idx + 1] ?? null : null; },
			get id() { return this._attrs.id ?? ''; },
			set id(v: string) { this.setAttribute('id', String(v)); },
			get className() { return this._attrs.class ?? ''; },
			set className(v: string) { this.setAttribute('class', String(v)); },
			get classList() {
				const list = () => (el._attrs.class ?? '').split(/\s+/).filter(Boolean);
				return {
					add: (...xs: string[]) => { const s = new Set(list()); for (const x of xs) { s.add(x); } el.setAttribute('class', [...s].join(' ')); },
					remove: (...xs: string[]) => { const s = new Set(list()); for (const x of xs) { s.delete(x); } el.setAttribute('class', [...s].join(' ')); },
					toggle: (x: string, force?: boolean) => { const s = new Set(list()); const on = force ?? !s.has(x); if (on) { s.add(x); } else { s.delete(x); } el.setAttribute('class', [...s].join(' ')); return on; },
					contains: (x: string) => list().includes(x),
				};
			},
			get dataset() {
				const d: Record<string, string> = {};
				for (const [k, v] of Object.entries(this._attrs)) {
					if (k.startsWith('data-')) { d[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = String(v); }
				}
				return d;
			},
			get value() {
				if (this._value !== undefined) { return this._value; }
				if (tag === 'textarea') { return this.textContent; }
				if (tag === 'select') {
					const opts = this.options;
					const sel = opts.find((o: any) => o.hasAttribute('selected')) ?? opts[0];
					return sel ? (sel._attrs.value ?? sel.textContent) : '';
				}
				return this._attrs.value ?? '';
			},
			set value(v: string) {
				this._value = String(v);
				if (tag === 'textarea') { this.textContent = this._value; }
				else { this._attrs.value = this._value; }
				scheduleSync();
			},
			get checked() { return this._checked ?? ('checked' in this._attrs); },
			set checked(v: boolean) {
				this._checked = !!v;
				if (this._checked) { this._attrs.checked = ''; } else { delete this._attrs.checked; }
				scheduleSync();
			},
			get disabled() { return 'disabled' in this._attrs; },
			set disabled(v: boolean) { if (v) { this.setAttribute('disabled', ''); } else { this.removeAttribute('disabled'); } },
			get options() { return this.querySelectorAll('option'); },
			get textContent(): string {
				if (this.nodeType === 3) { return this._text; }
				return this._children.map((c: any) => c.textContent).join('');
			},
			set textContent(v: string) {
				if (this.nodeType === 3) { this._text = String(v ?? ''); scheduleSync(); return; }
				for (const c of this._children) { c.parentNode = null; }
				this._children = [];
				if (v !== null && v !== undefined && String(v) !== '') { this.appendChild(makeNode(3, '', String(v))); }
				scheduleSync();
			},
			get innerText() { return this.textContent; },
			set innerText(v: string) { this.textContent = v; },
			get innerHTML() {
				if (this.nodeType === 3) { return this._text; }
				return this._children.map((c: any) => c.outerHTML).join('');
			},
			set innerHTML(v: string) {
				for (const c of this._children) { c.parentNode = null; }
				this._children = [];
				for (const n of parseHtml(String(v ?? ''))) { this.appendChild(buildDomNode(n)); }
				scheduleSync();
			},
			get outerHTML(): string {
				if (this.nodeType === 3) { return this._text; }
				const attrs = Object.entries(this._attrs).map(([k, v]) => v === '' ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`).join(' ');
				const t = this.tagName.toLowerCase();
				if (VOID_TAGS.has(t)) { return `<${t}${attrs ? ' ' + attrs : ''}>`; }
				return `<${t}${attrs ? ' ' + attrs : ''}>${this.innerHTML}</${t}>`;
			},
			getAttribute(k: string) { const key = String(k).toLowerCase(); return key in this._attrs ? this._attrs[key] : null; },
			setAttribute(k: string, v: string) { this._attrs[String(k).toLowerCase()] = String(v); scheduleSync(); },
			removeAttribute(k: string) { delete this._attrs[String(k).toLowerCase()]; scheduleSync(); },
			hasAttribute(k: string) { return String(k).toLowerCase() in this._attrs; },
			appendChild(child: any) {
				if (child.nodeType === 11) { for (const c of [...child._children]) { this.appendChild(c); } return child; }
				if (child.parentNode) { child.parentNode.removeChild(child); }
				child.parentNode = this;
				this._children.push(child);
				scheduleSync();
				return child;
			},
			append(...nodes: any[]) { for (const n of nodes) { this.appendChild(typeof n === 'string' ? makeNode(3, '', n) : n); } },
			prepend(...nodes: any[]) { for (let k = nodes.length - 1; k >= 0; k--) { const n = nodes[k]; this.insertBefore(typeof n === 'string' ? makeNode(3, '', n) : n, this.firstChild); } },
			insertBefore(child: any, ref: any) {
				if (!ref) { return this.appendChild(child); }
				if (child.nodeType === 11) { for (const c of [...child._children]) { this.insertBefore(c, ref); } return child; }
				if (child.parentNode) { child.parentNode.removeChild(child); }
				const idx = this._children.indexOf(ref);
				if (idx < 0) { return this.appendChild(child); }
				child.parentNode = this;
				this._children.splice(idx, 0, child);
				scheduleSync();
				return child;
			},
			removeChild(child: any) {
				const idx = this._children.indexOf(child);
				if (idx >= 0) { this._children.splice(idx, 1); child.parentNode = null; scheduleSync(); }
				return child;
			},
			replaceChildren(...nodes: any[]) { for (const c of [...this._children]) { this.removeChild(c); } this.append(...nodes); },
			remove() { this.parentNode?.removeChild(this); },
			cloneNode(deep = false) {
				const c = makeNode(this.nodeType, tag, this._text);
				c._attrs = { ...this._attrs };
				if (deep) { for (const k of this._children) { c.appendChild(k.cloneNode(true)); } }
				return c;
			},
			matches(sel: string) { return matchesSelector(this, sel); },
			closest(sel: string) { let cur: any = this; while (cur && cur.nodeType === 1) { if (matchesSelector(cur, sel)) { return cur; } cur = cur.parentNode; } return null; },
			querySelector(sel: string): any { return this.querySelectorAll(sel)[0] ?? null; },
			querySelectorAll(sel: string): any[] {
				const out: any[] = [];
				const walk = (n: any) => { for (const c of n._children) { if (c.nodeType === 1) { if (matchesSelector(c, sel)) { out.push(c); } walk(c); } } };
				walk(this);
				return out;
			},
			getElementsByTagName(t: string) { return this.querySelectorAll(t); },
			getElementsByClassName(c: string) { return this.querySelectorAll('.' + c.trim().replace(/\s+/g, '.')); },
			addEventListener(type: string, fn: any) { addListener(this, type, fn); },
			removeEventListener(type: string, fn: any) { removeListener(this, type, fn); },
			dispatchEvent(evt: any) { return dispatch(this, evt); },
			focus() {},
			click() { dispatch(this, makeEvent('click')); },
		};
		if (nodeType === 1) { nodeRegistry.set(nid, el); }
		return el;
	};

	const buildDomNode = (n: HtmlNode): any => {
		if (n.type === 'text') { return makeNode(3, '', n.text ?? ''); }
		const el = makeNode(1, n.tag ?? 'div');
		if (n.attrs) { el._attrs = { ...n.attrs }; }
		if (n.rawSvg) { el._rawSvg = n.rawSvg; }
		for (const c of n.children ?? []) { el.appendChild(buildDomNode(c)); }
		return el;
	};

	const rootEl = makeNode(1, 'html');
	for (const n of initialNodes) { rootEl.appendChild(buildDomNode(n)); }
	const bodyEl = rootEl.querySelector('body') ?? rootEl;
	const headEl = rootEl.querySelector('head') ?? makeNode(1, 'head');
	const titleEl = headEl.querySelector('title');

	const doc: any = {
		nodeType: 9,
		documentElement: rootEl,
		head: headEl,
		body: bodyEl,
		get title() { return titleEl ? titleEl.textContent : entry.title; },
		set title(v: string) { if (titleEl) { titleEl.textContent = String(v); } else { entry.title = String(v); } scheduleSync(); },
		createElement: (tag: string) => makeNode(1, tag),
		createTextNode: (t: string) => makeNode(3, '', String(t ?? '')),
		createDocumentFragment: () => makeNode(11, '#fragment'),
		getElementById: (id: string) => {
			const findId = (n: any): any => { for (const c of n._children) { if (c.nodeType === 1) { if (c._attrs.id === id) { return c; } const sub = findId(c); if (sub) { return sub; } } } return null; };
			return findId(rootEl);
		},
		querySelector: (sel: string) => rootEl.querySelector(sel),
		querySelectorAll: (sel: string) => rootEl.querySelectorAll(sel),
		getElementsByTagName: (t: string) => rootEl.querySelectorAll(t),
		getElementsByClassName: (c: string) => rootEl.querySelectorAll('.' + c.trim().replace(/\s+/g, '.')),
		addEventListener: (type: string, fn: any) => addListener(doc, type, fn),
		removeEventListener: (type: string, fn: any) => removeListener(doc, type, fn),
		dispatchEvent: (evt: any) => dispatch(doc, evt),
	};

	let apiAcquired = false;
	const vscodeApi = {
		postMessage(message: any) {
			if (entry.disposed) { return; }
			const serialized = serializeWebviewMessage(message, { serializeBuffersForPostMessage: entry.serializeBuffers });
			needs.host('ExtHostWebviews').$onMessage(entry.handle, serialized.message, new SerializableObjectWithBuffers(serialized.buffers));
		},
		getState() { return entry.state === undefined ? undefined : JSON.parse(JSON.stringify(entry.state)); },
		setState(newState: any) {
			entry.state = newState === undefined ? undefined : JSON.parse(JSON.stringify(newState));
			savedStates.set(entry.viewType, entry.state);
			needs.note('codered/webviewSavedState', { handle: entry.handle, viewType: entry.viewType, state: entry.state === undefined ? '' : JSON.stringify(entry.state) });
			return entry.state;
		},
	};

	const timers = new Set<any>();
	const intervals = new Set<any>();
	const memStorage = new Map<string, string>();
	const win: any = {
		document: doc,
		location: { href: baseHref ?? 'vscode-webview://codered/', origin: 'vscode-webview://codered' },
		navigator: { userAgent: 'CodeRed', language: 'en-US' },
		localStorage: {
			getItem: (k: string) => memStorage.get(String(k)) ?? null,
			setItem: (k: string, v: string) => { memStorage.set(String(k), String(v)); },
			removeItem: (k: string) => { memStorage.delete(String(k)); },
			clear: () => memStorage.clear(),
		},
		console: {
			log: (...a: any[]) => needs.log(a.map(String).join(' ')),
			warn: (...a: any[]) => needs.log(a.map(String).join(' ')),
			error: (...a: any[]) => needs.log(a.map(String).join(' ')),
			info: (...a: any[]) => needs.log(a.map(String).join(' ')),
		},
		setTimeout: (fn: any, ms = 0, ...args: any[]) => {
			const t = setTimeout(() => { timers.delete(t); if (typeof fn === 'function') { try { fn(...args); } catch (e) { needs.log(`webview timer error: ${e}`); } } }, Math.max(0, Number(ms) || 0));
			timers.add(t); return t;
		},
		clearTimeout: (t: any) => { timers.delete(t); clearTimeout(t); },
		setInterval: (fn: any, ms = 16, ...args: any[]) => {
			const t = setInterval(() => { if (typeof fn === 'function') { try { fn(...args); } catch (e) { needs.log(`webview interval error: ${e}`); } } }, Math.max(10, Number(ms) || 16));
			intervals.add(t); return t;
		},
		clearInterval: (t: any) => { intervals.delete(t); clearInterval(t); },
		queueMicrotask: (fn: any) => queueMicrotask(() => { try { fn(); } catch (e) { needs.log(`webview microtask error: ${e}`); } }),
		requestAnimationFrame: (fn: any) => win.setTimeout(() => fn(Date.now()), 16),
		cancelAnimationFrame: (t: any) => win.clearTimeout(t),
		addEventListener: (type: string, fn: any) => addListener(win, type, fn),
		removeEventListener: (type: string, fn: any) => removeListener(win, type, fn),
		dispatchEvent: (evt: any) => dispatch(win, evt),
		Event: makeEvent,
		CustomEvent: (type: string, init: any = {}) => makeEvent(type, { detail: init.detail, ...init }),
		MessageEvent: (type: string, init: any = {}) => makeEvent(type, { data: init.data, ...init }),
		URL, URLSearchParams, TextEncoder, TextDecoder, atob, btoa,
		acquireVsCodeApi: () => {
			if (apiAcquired) { throw new Error('An instance of the VS Code API has already been acquired'); }
			apiAcquired = true;
			return vscodeApi;
		},
	};
	win.window = win;
	win.self = win;
	win.globalThis = win;

	const context = vm.createContext(win);
	entry.vm = { context, document: doc, window: win, timers, intervals, nodes: nodeRegistry, disposed: false };
	return entry.vm;
}

function runWebviewScripts(entry: WebviewEntry, initialNodes: HtmlNode[], csp: { scriptSrc?: string[] }, baseHref?: string) {
	const scripts: { code: string; src?: string }[] = [];
	const collect = (list: HtmlNode[]) => {
		for (const n of list) {
			if (n.type !== 'element') { continue; }
			if (n.tag === 'script') {
				const attrs = n.attrs ?? {};
				const type = (attrs.type ?? '').toLowerCase();
				if (type && type !== 'text/javascript' && type !== 'application/javascript' && type !== 'module') { continue; }
				if (attrs.src) {
					if (!scriptAllowedByCsp(csp, attrs, true)) { continue; }
					const res = resolveWebviewResource(attrs.src, entry, baseHref);
					if (res.kind === 'local') { scripts.push({ code: res.data.toString('utf8'), src: attrs.src }); }
				} else {
					if (!scriptAllowedByCsp(csp, attrs, false)) { continue; }
					const code = (n.children ?? []).map(c => c.text ?? '').join('');
					if (code.trim()) { scripts.push({ code }); }
				}
				continue;
			}
			if (n.children?.length) { collect(n.children); }
		}
	};
	collect(initialNodes);
	const v = createDomRuntime(entry, initialNodes, baseHref);
	for (const s of scripts) {
		try { vm.runInContext(s.code, v.context, { timeout: VM_TIMEOUT_MS, filename: s.src ?? 'webview-inline.js' }); }
		catch (e) { needs.log(`webview script error: ${e}`); }
	}
	try {
		v.document.dispatchEvent({ type: 'DOMContentLoaded', bubbles: true, cancelable: false, target: v.document });
		v.window.dispatchEvent({ type: 'load', bubbles: false, cancelable: false, target: v.window });
	} catch (e) { needs.log(`webview load error: ${e}`); }
	if (v.syncTimer) { clearTimeout(v.syncTimer); v.syncTimer = undefined; }
}

// --- Serializing DOM / HtmlNode tree into CodeRed WebBlocks -------------------------------------

function hiddenStyle(attrs: Record<string, string>, styleObj?: Record<string, string>): boolean {
	if ('hidden' in attrs) { return true; }
	const st = (attrs.style ?? '').toLowerCase();
	if (/display\s*:\s*none|visibility\s*:\s*hidden/.test(st)) { return true; }
	if (styleObj && (styleObj.display === 'none' || styleObj.visibility === 'hidden')) { return true; }
	return false;
}

function inlineStyleColor(attrs: Record<string, string>, prop: 'color' | 'background-color' | 'background'): string | undefined {
	const st = attrs.style ?? '';
	const re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i');
	const m = re.exec(st);
	return m ? color(m[1].trim(), 'dark') : undefined;
}

function serializeDomTree(root: any, entry: WebviewEntry, baseHref?: string): WebBlock[] {
	const blocks: WebBlock[] = [];
	let totalText = 0;
	entry.nodeMap.clear();

	const getTag = (n: any): string => n.nodeType === 1 ? n.tagName.toLowerCase() : (n.tag ?? '').toLowerCase();
	const getAttrs = (n: any): Record<string, string> => n._attrs ?? n.attrs ?? {};
	const getChildren = (n: any): any[] => n._children ?? n.children ?? [];
	const getText = (n: any): string => n.nodeType === 3 || n.type === 'text' ? (n._text ?? n.text ?? '') : '';
	const getNid = (n: any): string => n._nid ?? `s${entry.nodeMap.size + 1}`;
	const isText = (n: any): boolean => n.nodeType === 3 || n.type === 'text';

	const plainTextOf = (n: any): string => {
		if (isText(n)) { return getText(n); }
		const tag = getTag(n);
		if (tag === 'br') { return '\n'; }
		if (SKIP_TAGS.has(tag)) { return ''; }
		return getChildren(n).map(plainTextOf).join('');
	};

	const pushSpan = (runs: WebSpan[], span: WebSpan) => {
		if (!span.text || totalText >= MOST_TEXT) { return; }
		totalText += span.text.length;
		const last = runs[runs.length - 1];
		if (last && !!last.bold === !!span.bold && !!last.italic === !!span.italic && !!last.code === !!span.code && !!last.strike === !!span.strike && (last.link ?? '') === (span.link ?? '') && (last.cmd ?? '') === (span.cmd ?? '') && (last.fg ?? '') === (span.fg ?? '') && (last.bg ?? '') === (span.bg ?? '')) {
			last.text += span.text;
		} else {
			runs.push(span);
		}
	};

	const collectRuns = (n: any, style: Omit<WebSpan, 'text'>, runs: WebSpan[]) => {
		if (blocks.length >= MOST_BLOCKS || totalText >= MOST_TEXT) { return; }
		if (isText(n)) {
			const txt = getText(n).replace(/[ \t\r\n]+/g, ' ');
			if (txt) { pushSpan(runs, { ...style, text: txt }); }
			return;
		}
		const tag = getTag(n);
		const attrs = getAttrs(n);
		if (SKIP_TAGS.has(tag) || hiddenStyle(attrs, n.style)) { return; }
		if (tag === 'br') { pushSpan(runs, { ...style, text: '\n' }); return; }
		if (tag === 'button' || tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'img' || tag === 'svg') {
			flushRuns(runs);
			emitElement(n, 0);
			return;
		}
		const next: Omit<WebSpan, 'text'> = { ...style };
		if (tag === 'b' || tag === 'strong') { next.bold = true; }
		else if (tag === 'i' || tag === 'em') { next.italic = true; }
		else if (tag === 'code' || tag === 'kbd' || tag === 'samp') { next.code = true; }
		else if (tag === 's' || tag === 'del' || tag === 'strike') { next.strike = true; }
		else if (tag === 'mark') { next.bg = 'editor.findMatchHighlightBackground'; }
		else if (tag === 'a' && attrs.href) {
			const href = attrs.href.trim();
			if (/^command:/i.test(href)) {
				const cmdId = href.slice('command:'.length).split('?')[0];
				if (commandAllowed(cmdId, entry.options?.enableCommandUris)) { next.cmd = href; }
			} else if (/^(https?:|mailto:)/i.test(href) || href.startsWith('#')) {
				next.link = href;
			}
		}
		const fg = inlineStyleColor(attrs, 'color');
		const bg = inlineStyleColor(attrs, 'background-color') ?? inlineStyleColor(attrs, 'background');
		if (fg) { next.fg = fg; }
		if (bg) { next.bg = bg; }
		for (const c of getChildren(n)) { collectRuns(c, next, runs); }
	};

	const trimRuns = (runs: WebSpan[]): WebSpan[] => {
		if (!runs.length) { return []; }
		const out = runs.map(r => ({ ...r }));
		out[0].text = out[0].text.replace(/^\s+/, '');
		out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, '');
		return out.filter(r => r.text.length > 0);
	};

	const flushRuns = (runs: WebSpan[], kind: 'para' | 'quote' = 'para', anchor?: string) => {
		const clean = trimRuns(runs);
		runs.length = 0;
		if (clean.length && blocks.length < MOST_BLOCKS) {
			blocks.push(kind === 'quote' ? { kind: 'quote', runs: clean } : { kind: 'para', anchor, runs: clean });
		}
	};

	const emitList = (n: any, depth: number, ordered: boolean) => {
		let index = Number(getAttrs(n).start) || 1;
		for (const c of getChildren(n)) {
			if (blocks.length >= MOST_BLOCKS) { return; }
			if (isText(c)) { continue; }
			const tag = getTag(c);
			if (tag === 'ul' || tag === 'ol') { emitList(c, Math.min(depth + 1, 6), tag === 'ol'); continue; }
			if (tag !== 'li') { emitElement(c, depth); continue; }
			const runs: WebSpan[] = [];
			const nested: any[] = [];
			for (const gc of getChildren(c)) {
				const gt = isText(gc) ? '' : getTag(gc);
				if (gt === 'ul' || gt === 'ol') { nested.push(gc); } else { collectRuns(gc, {}, runs); }
			}
			const clean = trimRuns(runs);
			const mark = ordered ? `${index++}.` : '\u2022';
			if (clean.length) { blocks.push({ kind: 'item', depth, mark, runs: clean }); }
			for (const sub of nested) { emitList(sub, Math.min(depth + 1, 6), getTag(sub) === 'ol'); }
		}
	};

	const emitElement = (n: any, listDepth: number) => {
		if (blocks.length >= MOST_BLOCKS || totalText >= MOST_TEXT) { return; }
		if (isText(n)) {
			const t = getText(n).replace(/[ \t\r\n]+/g, ' ').trim();
			if (t) { blocks.push({ kind: 'para', runs: [{ text: t }] }); totalText += t.length; }
			return;
		}
		const tag = getTag(n);
		const attrs = getAttrs(n);
		if (SKIP_TAGS.has(tag) || hiddenStyle(attrs, n.style)) { return; }
		if (tag === 'noscript') { if (entry.options?.enableScripts) { return; } for (const c of getChildren(n)) { emitElement(c, listDepth); } return; }
		if (tag === 'hr') { blocks.push({ kind: 'rule' }); return; }
		if (/^h[1-6]$/.test(tag)) {
			const runs: WebSpan[] = [];
			for (const c of getChildren(n)) { collectRuns(c, {}, runs); }
			const clean = trimRuns(runs);
			if (clean.length) { blocks.push({ kind: 'head', level: Number(tag[1]), anchor: attrs.id, runs: clean }); }
			return;
		}
		if (tag === 'pre') {
			const codeEl = getChildren(n).find((c: any) => !isText(c) && getTag(c) === 'code');
			const cls = (codeEl ? getAttrs(codeEl).class : attrs.class) ?? '';
			const m = /(?:language-|lang-)([a-z0-9_+-]+)/i.exec(cls);
			const text = plainTextOf(codeEl ?? n).replace(/^\n+|\n+$/g, '');
			blocks.push({ kind: 'code', lang: m?.[1] ?? '', text: text.slice(0, MOST_TEXT) });
			totalText += text.length;
			return;
		}
		if (tag === 'blockquote') {
			const runs: WebSpan[] = [];
			for (const c of getChildren(n)) { collectRuns(c, {}, runs); }
			flushRuns(runs, 'quote');
			return;
		}
		if (tag === 'ul' || tag === 'ol') { emitList(n, listDepth, tag === 'ol'); return; }
		if (tag === 'table') {
			const rows: string[][] = [];
			const collectRows = (el: any) => {
				for (const c of getChildren(el)) {
					if (isText(c)) { continue; }
					const t = getTag(c);
					if (t === 'tr') {
						const cells = getChildren(c).filter((x: any) => !isText(x) && (getTag(x) === 'td' || getTag(x) === 'th')).map((x: any) => plainTextOf(x).replace(/\s+/g, ' ').trim());
						if (cells.length) { rows.push(cells); }
					} else if (t === 'thead' || t === 'tbody' || t === 'tfoot') { collectRows(c); }
				}
			};
			collectRows(n);
			if (rows.length) { blocks.push({ kind: 'table', rows }); }
			return;
		}
		if (tag === 'img') {
			const alt = attrs.alt ?? '';
			const w = parseFloat(attrs.width) || 0;
			const h = parseFloat(attrs.height) || 0;
			const res = resolveWebviewResource(attrs.src ?? '', entry, baseHref);
			if (res.kind === 'local' || res.kind === 'data') {
				const id = registerImageBytes(res.data);
				if (id) { blocks.push({ kind: 'image', src: id, alt, w, h }); return; }
			}
			blocks.push({ kind: 'image', src: '', alt: alt || 'image', w: 0, h: 0, note: res.kind === 'remote' ? 'remote image, not fetched' : res.kind === 'blocked' ? res.reason : 'image unavailable' });
			return;
		}
		if (tag === 'svg') {
			const raw = n._rawSvg ?? (n.outerHTML ?? '');
			const w = parseFloat(attrs.width) || 0;
			const h = parseFloat(attrs.height) || 0;
			if (raw) {
				const id = registerImageBytes(Buffer.from(raw, 'utf8'));
				if (id) { blocks.push({ kind: 'image', src: id, alt: attrs['aria-label'] ?? 'svg', w: w || 120, h: h || 80 }); return; }
			}
			return;
		}
		if (tag === 'button') {
			const id = getNid(n);
			entry.nodeMap.set(id, { tag, attrs });
			const text = plainTextOf(n).replace(/\s+/g, ' ').trim() || attrs['aria-label'] || 'Button';
			const cls = (attrs.class ?? '').toLowerCase();
			blocks.push({ kind: 'button', id, text, primary: attrs.type === 'submit' || cls.includes('primary'), disabled: 'disabled' in attrs });
			return;
		}
		if (tag === 'input') {
			const inputType = (attrs.type ?? 'text').toLowerCase();
			if (inputType === 'hidden') { return; }
			const id = getNid(n);
			entry.nodeMap.set(id, { tag, attrs });
			if (inputType === 'button' || inputType === 'submit' || inputType === 'reset') {
				blocks.push({ kind: 'button', id, text: n.value || attrs.value || 'Submit', primary: inputType === 'submit', disabled: 'disabled' in attrs });
				return;
			}
			const checked = n._checked ?? ('checked' in attrs);
			const value = n._value ?? attrs.value ?? '';
			blocks.push({ kind: 'input', id, inputType, value, placeholder: attrs.placeholder ?? '', label: attrs['aria-label'] ?? '', checked, disabled: 'disabled' in attrs });
			return;
		}
		if (tag === 'textarea') {
			const id = getNid(n);
			entry.nodeMap.set(id, { tag, attrs });
			const value = n._value ?? plainTextOf(n);
			blocks.push({ kind: 'textarea', id, value, placeholder: attrs.placeholder ?? '', disabled: 'disabled' in attrs });
			return;
		}
		if (tag === 'select') {
			const id = getNid(n);
			entry.nodeMap.set(id, { tag, attrs });
			const opts = getChildren(n).filter((c: any) => !isText(c) && getTag(c) === 'option');
			const options = opts.map((o: any) => plainTextOf(o).trim() || (getAttrs(o).value ?? ''));
			const sel = opts.find((o: any) => 'selected' in getAttrs(o)) ?? opts[0];
			const value = n._value ?? (sel ? (plainTextOf(sel).trim() || getAttrs(sel).value || '') : (options[0] ?? ''));
			blocks.push({ kind: 'select', id, value, options, disabled: 'disabled' in attrs });
			return;
		}
		if (tag === 'label') {
			const control = getChildren(n).find((c: any) => !isText(c) && (getTag(c) === 'input' || getTag(c) === 'select' || getTag(c) === 'textarea'));
			if (control && getChildren(n).every((c: any) => c === control || isText(c) || ['span', 'b', 'strong', 'i', 'em', 'code'].includes(getTag(c)))) {
				const before = blocks.length;
				emitElement(control, listDepth);
				const labelText = getChildren(n).filter((c: any) => c !== control).map(plainTextOf).join('').replace(/\s+/g, ' ').trim();
				const last = blocks[before];
				if (last && last.kind === 'input' && !last.label && labelText) { last.label = labelText; }
				return;
			}
		}
		// Generic block/container: flow inline children into paragraphs and recurse on block children.
		const BLOCK_KIDS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside', 'form', 'fieldset', 'ul', 'ol', 'pre', 'blockquote', 'hr', 'table', 'img', 'svg', 'button', 'input', 'textarea', 'select', 'label', 'details', 'figure']);
		const runs: WebSpan[] = [];
		for (const c of getChildren(n)) {
			if (!isText(c) && BLOCK_KIDS.has(getTag(c))) {
				flushRuns(runs, 'para', attrs.id);
				emitElement(c, listDepth);
			} else {
				collectRuns(c, {}, runs);
			}
		}
		flushRuns(runs, 'para', attrs.id);
	};

	emitElement(root, 0);
	return blocks;
}

function emitRendered(entry: WebviewEntry, blocks: WebBlock[], docTitle?: string) {
	if (entry.disposed) { return; }
	needs.note('codered/webview', {
		handle: entry.handle,
		viewId: entry.kind === 'view' ? entry.viewType : '',
		title: docTitle || entry.title,
		blocks,
		scripts: !!entry.options?.enableScripts,
		forms: entry.options?.enableForms ?? !!entry.options?.enableScripts,
	});
}

function renderEntry(entry: WebviewEntry) {
	if (entry.disposed) { return; }
	const nodes = parseHtml(entry.html);
	const baseHref = findBaseHref(nodes);
	const csp = parseCsp(nodes);
	if (entry.options?.enableScripts) {
		runWebviewScripts(entry, nodes, csp, baseHref);
		const v = entry.vm!;
		emitRendered(entry, serializeDomTree(v.document.body ?? v.document.documentElement, entry, baseHref), v.document.title || undefined);
	} else {
		disposeVm(entry);
		const bodyNode = findTag(nodes, 'body');
		const rootNode: HtmlNode = bodyNode ?? { type: 'element', tag: '#root', attrs: {}, children: nodes };
		const titleNode = findTag(nodes, 'title');
		const docTitle = titleNode ? (titleNode.children ?? []).map(c => c.text ?? '').join('').trim() : undefined;
		emitRendered(entry, serializeDomTree(rootNode, entry, baseHref), docTitle);
	}
}

function findTag(nodes: HtmlNode[], tag: string): HtmlNode | undefined {
	for (const n of nodes) {
		if (n.type !== 'element') { continue; }
		if (n.tag === tag) { return n; }
		if (n.children?.length) { const found = findTag(n.children, tag); if (found) { return found; } }
	}
	return undefined;
}

// --- Icon conversion for WebviewPanel.iconPath -------------------------------------------------

function panelIconFace(value: any, entry: WebviewEntry): any {
	if (!value) { return undefined; }
	if (typeof value === 'object' && typeof value.id === 'string' && !('dark' in value) && !('light' in value)) {
		return needs.sign(value.id);
	}
	const roots = effectiveRoots(entry);
	const safeIcon = (u: any) => {
		if (!u) { return undefined; }
		const uri = URI.revive(u);
		if (uri.scheme === 'file' && !isPathWithinRoots(uri.fsPath, roots)) { return undefined; }
		return icon(u);
	};
	const face = { dark: safeIcon(value.dark), light: safeIcon(value.light) };
	for (const i of newIcons()) { needs.note('codered/icon', i); }
	return face;
}

// --- MainThread RPC handlers --------------------------------------------------------------------

export const webviewServes: Record<string, (...a: any[]) => any> = {
	'MainThreadWebviews.$setHtml': (handle, value) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.html = String(value ?? '');
		renderEntry(entry);
	},
	'MainThreadWebviews.$setOptions': (handle, options) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.options = options ?? {};
		if (entry.html) { renderEntry(entry); }
	},
	'MainThreadWebviews.$postMessage': (handle, value, ...buffers) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return false; }
		const { message } = deserializeWebviewMessage(value, buffers ?? []);
		const v = entry.vm;
		if (v && !v.disposed) {
			try { v.window.dispatchEvent({ type: 'message', bubbles: false, cancelable: false, data: message, origin: 'vscode-webview://codered' }); }
			catch (e) { needs.log(`webview message error: ${e}`); }
		}
		return true;
	},

	'MainThreadWebviewPanels.$createWebviewPanel': (extension, handle, viewType, initData, showOptions) => {
		const entry: WebviewEntry = {
			handle,
			kind: 'panel',
			viewType,
			title: initData?.title ?? viewType,
			extensionLocation: URI.revive(extension.location),
			options: initData?.webviewOptions ?? {},
			panelOptions: initData?.panelOptions ?? {},
			serializeBuffers: !!initData?.serializeBuffersForPostMessage,
			html: '',
			disposed: false,
			active: !showOptions?.preserveFocus,
			visible: true,
			column: typeof showOptions?.viewColumn === 'number' ? showOptions.viewColumn : -1,
			state: savedStates.get(viewType),
			nodeMap: new Map(),
		};
		entries.set(handle, entry);
		needs.note('codered/webviewOpen', {
			handle,
			viewType,
			title: entry.title,
			column: entry.column,
			preserveFocus: !!showOptions?.preserveFocus,
			find: !!entry.panelOptions.enableFindWidget,
			retain: !!entry.panelOptions.retainContextWhenHidden,
		});
	},
	'MainThreadWebviewPanels.$disposeWebview': (handle) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.disposed = true;
		disposeVm(entry);
		entries.delete(handle);
		needs.note('codered/webviewClose', { handle });
	},
	'MainThreadWebviewPanels.$reveal': (handle, showOptions) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		needs.note('codered/webviewReveal', {
			handle,
			column: typeof showOptions?.viewColumn === 'number' ? showOptions.viewColumn : undefined,
			preserveFocus: !!showOptions?.preserveFocus,
		});
	},
	'MainThreadWebviewPanels.$setTitle': (handle, value) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.title = String(value ?? '');
		needs.note('codered/webviewTitle', { handle, title: entry.title });
	},
	'MainThreadWebviewPanels.$setIconPath': (handle, value) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		const face = panelIconFace(value, entry);
		if (face) { needs.note('codered/webviewTitle', { handle, title: entry.title, icon: face }); }
	},
	'MainThreadWebviewPanels.$registerSerializer': (viewType, options) => {
		serializers.set(viewType, { serializeBuffersForPostMessage: !!options?.serializeBuffersForPostMessage });
	},
	'MainThreadWebviewPanels.$unregisterSerializer': (viewType) => {
		serializers.delete(viewType);
	},

	'MainThreadWebviewViews.$registerWebviewViewProvider': (extension, viewType, options) => {
		viewProviders.set(viewType, { extension, options: options ?? { serializeBuffersForPostMessage: false } });
		if (watchedViews.has(viewType)) { void resolveWebviewView(viewType); }
	},
	'MainThreadWebviewViews.$unregisterWebviewViewProvider': (viewType) => {
		viewProviders.delete(viewType);
		for (const e of [...entries.values()]) {
			if (e.kind === 'view' && e.viewType === viewType) {
				e.disposed = true;
				disposeVm(e);
				entries.delete(e.handle);
			}
		}
	},
	'MainThreadWebviewViews.$setWebviewViewTitle': (handle, value) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.title = value ?? '';
		needs.onViewMeta(entry.viewType);
	},
	'MainThreadWebviewViews.$setWebviewViewDescription': (handle, value) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.description = value ?? undefined;
		needs.onViewMeta(entry.viewType);
	},
	'MainThreadWebviewViews.$setWebviewViewBadge': (handle, badge) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		entry.badge = badge?.value || undefined;
		needs.onViewMeta(entry.viewType);
	},
	'MainThreadWebviewViews.$show': (handle, preserveFocus) => {
		const entry = entries.get(handle);
		if (!entry || entry.disposed) { return; }
		needs.note('codered/webviewReveal', { handle, viewId: entry.viewType, preserveFocus: !!preserveFocus });
	},
};

// --- Watching WebviewViews and handling CodeRed interactions ------------------------------------

async function resolveWebviewView(viewType: string) {
	const prov = viewProviders.get(viewType);
	if (!prov) { return; }
	for (const e of entries.values()) {
		if (e.kind === 'view' && e.viewType === viewType && !e.disposed) { return; }
	}
	const handle = `wv-${nextHandle++}`;
	const title = needs.viewName(viewType) ?? viewType;
	const entry: WebviewEntry = {
		handle,
		kind: 'view',
		viewType,
		title,
		extensionLocation: URI.revive(prov.extension.location),
		options: {},
		panelOptions: { retainContextWhenHidden: !!prov.options.retainContextWhenHidden },
		serializeBuffers: !!prov.options.serializeBuffersForPostMessage,
		html: '',
		disposed: false,
		active: true,
		visible: true,
		column: 0,
		state: savedStates.get(viewType),
		nodeMap: new Map(),
	};
	entries.set(handle, entry);
	try {
		await needs.host('ExtHostWebviewViews').$resolveWebviewView(handle, viewType, title, entry.state, CancellationToken.None);
	} catch (e) {
		needs.log(`${viewType}: ${e}`);
	}
}

export function watchWebviews(ids: string[]) {
	const now = new Set(ids);
	const H = needs.host('ExtHostWebviewViews');
	for (const id of watchedViews) {
		if (!now.has(id)) {
			const entry = [...entries.values()].find(e => e.kind === 'view' && e.viewType === id && !e.disposed);
			if (entry) {
				entry.visible = false;
				void H.$onDidChangeWebviewViewVisibility(entry.handle, false);
				if (!entry.panelOptions.retainContextWhenHidden) {
					entry.disposed = true;
					disposeVm(entry);
					entries.delete(entry.handle);
					void H.$disposeWebviewView(entry.handle);
				}
			}
		}
	}
	watchedViews.clear();
	for (const id of now) {
		watchedViews.add(id);
		const existing = [...entries.values()].find(e => e.kind === 'view' && e.viewType === id && !e.disposed);
		if (existing) {
			if (!existing.visible) {
				existing.visible = true;
				void H.$onDidChangeWebviewViewVisibility(existing.handle, true);
			}
		} else if (viewProviders.has(id)) {
			void resolveWebviewView(id);
		}
	}
}

export async function webviewAct(p: any) {
	const entry = entries.get(p?.handle);
	if (!entry || entry.disposed) { return; }
	const what = p.what;
	if (what === 'close' && entry.kind === 'panel') {
		entry.disposed = true;
		disposeVm(entry);
		entries.delete(entry.handle);
		await needs.host('ExtHostWebviewPanels').$onDidDisposeWebviewPanel(entry.handle);
		return;
	}
	if (what === 'state' && entry.kind === 'panel') {
		entry.active = !!p.active;
		entry.visible = !!p.visible;
		if (typeof p.column === 'number' && p.column >= 0) { entry.column = p.column; }
		needs.host('ExtHostWebviewPanels').$onDidChangeWebviewPanelViewStates({
			[entry.handle]: { active: entry.active, visible: entry.visible, position: Math.max(0, entry.column) },
		});
		return;
	}
	if (what === 'command' && typeof p.command === 'string') {
		const m = /^command:([^?]+)(?:\?(.*))?$/.exec(p.command);
		if (m && commandAllowed(m[1], entry.options?.enableCommandUris)) {
			let args: any = [];
			try { args = m[2] ? JSON.parse(decodeURIComponent(m[2])) : []; } catch { }
			await needs.run(m[1], Array.isArray(args) ? args : [args]);
		}
		return;
	}
	const v = entry.vm;
	if (!v || v.disposed) { return; }
	const node = v.nodes.get(p.node);
	if (!node) { return; }
	const tag = node.tagName.toLowerCase();
	const formsEnabled = entry.options?.enableForms ?? !!entry.options?.enableScripts;
	if (what === 'input' || what === 'change') {
		if (typeof p.value === 'string') { node._value = p.value; node._attrs.value = p.value; }
		if (typeof p.checked === 'boolean') { node._checked = p.checked; if (p.checked) { node._attrs.checked = ''; } else { delete node._attrs.checked; } }
		node.dispatchEvent(v.window.Event(what, { bubbles: true }));
		if (what === 'input' && tag === 'select') { node.dispatchEvent(v.window.Event('change', { bubbles: true })); }
	} else if (what === 'click') {
		if (tag === 'input' && ((node._attrs.type ?? '').toLowerCase() === 'checkbox' || (node._attrs.type ?? '').toLowerCase() === 'radio')) {
			node._checked = typeof p.checked === 'boolean' ? p.checked : !node.checked;
			if (node._checked) { node._attrs.checked = ''; } else { delete node._attrs.checked; }
			node.dispatchEvent(v.window.Event('click', { bubbles: true }));
			node.dispatchEvent(v.window.Event('change', { bubbles: true }));
		} else {
			node.dispatchEvent(v.window.Event('click', { bubbles: true }));
			if (formsEnabled && (tag === 'button' || tag === 'input') && ((node._attrs.type ?? (tag === 'button' ? 'submit' : '')).toLowerCase() === 'submit')) {
				const form = node.closest?.('form');
				if (form) { form.dispatchEvent(v.window.Event('submit', { bubbles: true, cancelable: true })); }
			}
		}
	} else if (what === 'submit' && formsEnabled) {
		const form = tag === 'form' ? node : node.closest?.('form');
		if (form) { form.dispatchEvent(v.window.Event('submit', { bubbles: true, cancelable: true })); }
	}
}

export async function reviveWebview(p: any) {
	const viewType = p?.viewType;
	if (typeof viewType !== 'string' || !serializers.has(viewType)) { return; }
	const s = serializers.get(viewType)!;
	const handle = `wv-${nextHandle++}`;
	let state: any = undefined;
	if (typeof p.state === 'string' && p.state) {
		try { state = JSON.parse(p.state); } catch { state = undefined; }
	} else {
		state = savedStates.get(viewType);
	}
	const column = typeof p.column === 'number' && p.column >= 0 ? p.column : 0;
	const title = typeof p.title === 'string' && p.title ? p.title : viewType;
	const entry: WebviewEntry = {
		handle,
		kind: 'panel',
		viewType,
		title,
		extensionLocation: URI.file(needs.extensionRoots()[0] ?? needs.roots()[0] ?? '/'),
		options: {},
		panelOptions: {},
		serializeBuffers: s.serializeBuffersForPostMessage,
		html: '',
		disposed: false,
		active: true,
		visible: true,
		column,
		state,
		nodeMap: new Map(),
	};
	entries.set(handle, entry);
	needs.note('codered/webviewOpen', { handle, viewType, title, column, preserveFocus: false, find: false, retain: false });
	try {
		await needs.host('ExtHostWebviewPanels').$deserializeWebviewPanel(handle, viewType, { title, state, webviewOptions: {}, panelOptions: {}, active: true }, column);
	} catch (e) {
		needs.log(`${viewType}: revive failed: ${e}`);
	}
}
