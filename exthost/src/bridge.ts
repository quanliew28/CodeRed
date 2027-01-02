/* Runs VS Code's extension host and speaks the language server protocol to CodeRed over standard
   input and output. What has no place in that protocol goes as `codered/...` messages.

   bridge.js HOST HOME EXTENSIONS_DIR */
import * as net from 'net';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { spawn, ChildProcess } from 'child_process';
import { PersistentProtocol } from '../base/parts/ipc/common/ipc.net.js';
import { NodeSocket } from '../base/parts/ipc/node/ipc.net.js';
import { VSBuffer } from '../base/common/buffer.js';
import { RPCProtocol } from '../workbench/services/extensions/common/rpcProtocol.js';
import { MainContext, ExtHostContext } from '../workbench/api/common/extHost.protocol.js';
import { MessageType, createMessageOfType, isMessageOfType } from '../workbench/services/extensions/common/extensionHostProtocol.js';
import { ExtensionIdentifier } from '../platform/extensions/common/extensions.js';
import { URI } from '../base/common/uri.js';
import { CancellationToken, CancellationTokenSource } from '../base/common/cancellation.js';
import { CompletionItemKind } from '../editor/common/languages.js';
import { parse as parseGlob } from '../base/common/glob.js';
import { score } from '../editor/common/languageSelector.js';
import { answered, askServes, readyAsks } from './asks.js';
import { findRipgrep, prepareAppRoot } from './ripgrep.js';
import { plainly, press, readViews, refreshViewMeta, setFact, sign, statusParts, treeServes, viewTitle, watch } from './views.js';
import { addColors, addType, color, decorate, dropType, forget, hoverAt, hovers, newIcons } from './decorations.js';
import { clearWebviews, readyWebviews, reviveWebview, watchWebviews, webviewAct, webviewServes } from './webviews.js';

const [hostFile, home, extensionsDir] = process.argv.slice(2);

// --- to and from CodeRed

let nextAsk = 1;
const asked = new Map<number, (v: any) => void>();
const running = new Map<any, CancellationTokenSource>();
function tell(m: object) { const t = JSON.stringify({ jsonrpc: '2.0', ...m }); process.stdout.write(`Content-Length: ${Buffer.byteLength(t)}\r\n\r\n${t}`); }
const note = (method: string, params: object) => tell({ method, params });
const ask = (method: string, params: object) => new Promise<any>(done => { const id = nextAsk++; asked.set(id, done); tell({ id, method, params }); });
const log = (text: string) => note('window/logMessage', { type: 3, message: text });

let held = Buffer.alloc(0);
process.stdin.on('data', (b: Buffer) => {
	held = Buffer.concat([held, b]);
	for (; ;) {
		const end = held.indexOf('\r\n\r\n'); if (end < 0) { return; }
		const n = Number(/content-length: *(\d+)/i.exec(held.subarray(0, end).toString())?.[1]); if (held.length < end + 4 + n) { return; }
		const m = JSON.parse(held.subarray(end + 4, end + 4 + n).toString()); held = held.subarray(end + 4 + n);
		hear(m);
	}
});
process.stdin.on('end', () => leave());

async function hear(m: any) {
	if (m.method === undefined) { asked.get(m.id)?.(m.result); asked.delete(m.id); return; }
	if (m.id === undefined) { try { noted(m.method, m.params); } catch (e) { log(String(e)); } return; }
	const source = new CancellationTokenSource(); running.set(m.id, source);
	try { tell({ id: m.id, result: await answer(m.method, m.params, source.token) ?? null }); }
	catch (e: any) { tell({ id: m.id, error: { code: source.token.isCancellationRequested ? -32800 : -32603, message: String(e?.message ?? e) } }); }
	running.delete(m.id);
}

// --- shapes: theirs count from one, the protocol from zero

const pos = (p: any) => ({ lineNumber: p.line + 1, column: p.character + 1 });
const range = (r: any) => ({ startLineNumber: r.start.line + 1, startColumn: r.start.character + 1, endLineNumber: r.end.line + 1, endColumn: r.end.character + 1 });
const back = (r: any) => ({ start: { line: r.startLineNumber - 1, character: r.startColumn - 1 }, end: { line: r.endLineNumber - 1, character: r.endColumn - 1 } });
const edit = (e: any) => ({ range: back(e.range), newText: e.text ?? '' });
const md = (v: any): any => v === undefined || v === null ? undefined : typeof v === 'string' ? { kind: 'plaintext', value: v } : { kind: 'markdown', value: v.value };
const place = (l: any) => ({ uri: URI.revive(l.uri).toString(), range: back(l.targetSelectionRange ?? l.range) });
const command = (c: any) => c && { title: c.title ?? '', command: c.id, arguments: c.arguments ?? [] };
function workspaceEdit(w: any) {
	const out: any[] = [];
	for (const e of w.edits) {
		if (e.cellEdit) { throw new Error('Notebook changes from extensions are not supported yet.'); }
		if (!('textEdit' in e)) {
			const o = { overwrite: e.options?.overwrite, ignoreIfExists: e.options?.ignoreIfExists, ignoreIfNotExists: e.options?.ignoreIfNotExists, recursive: e.options?.recursive };
			const [was, to] = [e.oldResource && URI.revive(e.oldResource).toString(), e.newResource && URI.revive(e.newResource).toString()];
			out.push(was && to ? { kind: 'rename', oldUri: was, newUri: to, options: o } : to ? { kind: 'create', uri: to, options: o } : { kind: 'delete', uri: was, options: o }); continue;
		}
		const uri = URI.revive(e.resource).toString(); const last = out.at(-1);
		if (last?.textDocument?.uri === uri) { last.edits.push(edit(e.textEdit)); } else { out.push({ textDocument: { uri, version: e.versionId ?? null }, edits: [edit(e.textEdit)] }); }
	}
	return { documentChanges: out };
}

// --- what extensions have offered

interface Offer { kind: string; handle: number; selector: any[]; more: any[] }
const offers: Offer[] = [];
interface Open { uri: URI; lang: string; version: number; lines: string[]; eol: string; dirty: boolean }
const open = new Map<string, Open>();
const fitting = (kind: string, d: Open) => offers.filter(o => o.kind === kind)
	.map(o => ({ o, s: score(o.selector as any, d.uri, d.lang, true, undefined, undefined) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.o);

const WHAT: Record<string, string> = {
	$registerDocumentFormattingSupport: 'format', $registerRangeFormattingSupport: 'formatRange', $registerHoverProvider: 'hover', $registerCompletionsProvider: 'completion',
	$registerCodeActionSupport: 'actions', $registerDefinitionSupport: 'definition', $registerDeclarationSupport: 'declaration', $registerImplementationSupport: 'implementation',
	$registerTypeDefinitionSupport: 'typeDefinition', $registerReferenceSupport: 'references', $registerRenameSupport: 'rename',
};
const GIVES: Record<string, string> = {
	format: 'documentFormattingProvider', formatRange: 'documentRangeFormattingProvider', hover: 'hoverProvider', completion: 'completionProvider', actions: 'codeActionProvider', definition: 'definitionProvider',
	declaration: 'declarationProvider', implementation: 'implementationProvider', typeDefinition: 'typeDefinitionProvider', references: 'referencesProvider', rename: 'renameProvider',
};
let telling = false;
/** When an extension last began or stopped offering something. */
let stirred = 0;
/** Says what each open file can be asked for now. */
function offered() {
	if (telling) { return; }
	telling = true;
	setTimeout(() => {
		telling = false;
		for (const d of open.values()) {
			const can = Object.keys(GIVES).filter(k => fitting(k, d).length || (k === 'hover' && hovers(d.uri.toString())) || (k === 'formatRange' && false)).map(k => GIVES[k]);
			const letters = [...new Set(fitting('completion', d).flatMap(o => o.more[0] ?? []))];
			const formatters = [...new Set([...fitting('format', d), ...fitting('formatRange', d)].map(o => (o.more[0]?.value ?? '').toLowerCase()).filter(Boolean))];
			note('codered/offers', { uri: d.uri.toString(), can, letters, formatters });
		}
	}, 20);
}

// --- the extension host's questions

const wrongs = new Map<string, Map<string, any[]>>();
function showWrongs(keys: Iterable<string>) {
	for (const k of keys) {
		const all: any[] = []; for (const by of wrongs.values()) { all.push(...(by.get(k) ?? [])); }
		note('textDocument/publishDiagnostics', { uri: k, diagnostics: all.map(m => ({ range: back(m), message: m.message, severity: ({ 8: 1, 4: 2, 2: 3, 1: 4 } as any)[m.severity] ?? 1, source: m.source, code: typeof m.code === 'object' ? m.code?.value : m.code, tags: m.tags })) });
	}
}
const kept = (shared: boolean, id: string) => path.join(home, 'state', `${shared ? 'global' : folderKey}-${id.replace(/[^\w.-]/g, '_')}.json`);
const readText = async (f: string) => { try { return await fs.promises.readFile(f, 'utf8'); } catch { return undefined; } };
async function writeText(f: string, t: string) { await fs.promises.mkdir(path.dirname(f), { recursive: true }); const next = `${f}.${process.pid}.new`; await fs.promises.writeFile(next, t, { mode: 0o600 }); await fs.promises.rename(next, f); }
const real = (u: any) => { const v = URI.revive(u); if (v.scheme !== 'file') { throw new Error(`CodeRed can't read ${v.scheme}: files yet.`); } return v.fsPath; };
const kindOf = (s: fs.Stats | fs.Dirent) => s.isDirectory() ? 2 : s.isSymbolicLink() ? 64 : 1;
const fsError = (e: any) => { const x: any = new Error(e.message); x.name = ({ ENOENT: 'EntryNotFound (FileSystemError)', EEXIST: 'EntryExists (FileSystemError)', EACCES: 'NoPermissions (FileSystemError)', EISDIR: 'EntryIsADirectory (FileSystemError)', ENOTDIR: 'EntryNotADirectory (FileSystemError)' } as any)[e.code] ?? e.name; return x; };
const disk = async <T>(f: () => Promise<T>) => { try { return await f(); } catch (e) { throw fsError(e); } };

/** A pattern as the host sends it: text, or a folder and a pattern in it. */
const globOf = (g: any, top: string) => { const at = typeof g === 'object' && g ? (g.baseUri ? URI.revive(g.baseUri).fsPath : g.base ?? top) : top; const f = parseGlob(typeof g === 'string' ? g : g.pattern); return (full: string) => { const in_ = path.relative(at, full); return !in_.startsWith('..') && !!f(in_.split(path.sep).join('/'), path.basename(full)); }; };
/** Files under `tops`, never through links, and never into `.git`. */
async function findFiles(tops: string[], wanted: any[], unwanted: any[], most: number, token?: CancellationToken) {
	const out: string[] = []; let seen = 0;
	for (const top of tops) {
		const yes = wanted.map(g => globOf(g, top)), no = unwanted.map(g => globOf(g, top)); const due = [top];
		while (due.length && out.length < most && !token?.isCancellationRequested) {
			const dir = due.shift()!; let names: fs.Dirent[] = []; try { names = await fs.promises.readdir(dir, { withFileTypes: true }); } catch { }
			for (const e of names) {
				const full = path.join(dir, e.name); if (e.name === '.git' || no.some(f => f(full))) { continue; }
				if (e.isDirectory()) { if (++seen < 50000) { due.push(full); } } else if (e.isFile() && (!yes.length || yes.some(f => f(full)))) { out.push(full); if (out.length >= most) { break; } }
			}
		}
	}
	return out;
}
let tops: string[] = [];
const patterns = (p: any): any[] => !p ? [] : Array.isArray(p) ? p.flatMap(patterns) : typeof p === 'string' || p.pattern && (p.base || p.baseUri) ? [p] : p.pattern ? patterns(p.pattern) : Object.entries(p).filter(([, v]) => v === true).map(([k]) => k);

/** Opens a file, or a page in the browser, for an extension. */
function openFor(u: any, options?: any) {
	const uri = typeof u === 'string' ? URI.parse(u) : URI.revive(u);
	if (!['file', 'http', 'https', 'mailto'].includes(uri.scheme)) { throw new Error(`CodeRed can't open ${uri.scheme}: addresses yet.`); }
	const s = options?.selection; note('codered/open', { uri: uri.toString(), at: s ? { line: s.startLineNumber - 1, character: s.startColumn - 1 } : undefined, peek: options?.preview !== false && options?.pinned !== true }); return undefined;
}
/** Runs a command, whether an extension's or one of ours. */
async function runCommand(id: string, args: any[]) {
	await wake(`onCommand:${id}`); return commands.has(id) ? host('ExtHostCommands').$executeContributedCommand(id, ...args) : serves['MainThreadCommands.$executeCommand'](id, args);
}

const serves: Record<string, (...a: any[]) => any> = {
	...treeServes,
	...askServes,
	...webviewServes,
	'MainThreadTextEditors.$tryShowTextDocument': async (u, o) => {
		openFor(u, o); const k = URI.revive(u).toString();
		for (let n = 0; n < 100 && !shown.includes(k); n++) { await new Promise(y => setTimeout(y, 30)); } return shown.includes(k) ? editorId(k) : undefined;
	},
	'MainThreadWindow.$getInitialState': () => ({ isFocused: true, isActive: true }),
	'MainThreadWindow.$openUri': (_u, text) => { openFor(text ?? _u); return true; },
	'MainThreadWorkspace.$startFileSearch': async (folder, o, token) => {
		const from = folder ? [URI.revive(folder).fsPath] : tops; const no = [...patterns(o?.excludePattern), ...(o?.disregardExcludeSettings ? [] : ['**/node_modules'])];
		return (await findFiles(from, [...patterns(o?.includePattern), ...patterns(o?.filePattern)], no, o?.maxResults ?? 20000, token)).map(f => URI.file(f));
	},
	'MainThreadWorkspace.$checkExists': async (folders, includes, token) => (await findFiles(folders.map((f: any) => URI.revive(f).fsPath), includes, ['**/node_modules'], 1, token)).length > 0,
	'MainThreadCommands.$fireCommandActivationEvent': id => wake(`onCommand:${id}`),
	'MainThreadWindow.$asExternalUri': u => u,
	'MainThreadLanguageModelTools.$getTools': () => [],
	'MainThreadLanguages.$getLanguages': () => [...languages],
	'MainThreadCommands.$registerCommand': id => { commands.add(id); note('codered/command', { id, there: true }); },
	'MainThreadCommands.$unregisterCommand': id => { commands.delete(id); note('codered/command', { id, there: false }); },
	'MainThreadCommands.$getCommands': () => [...commands],
	'MainThreadCommands.$executeCommand': (id, args) => {
		if (commands.has(id)) { return host('ExtHostCommands').$executeContributedCommand(id, ...(args?.value ?? args ?? [])); }
		const given = args?.value ?? args ?? [];
		if (id === 'setContext' || id === '_setContext') { setFact(given[0], given[1]); return undefined; }
		if (id === '_workbench.open' || id === 'vscode.open') { return openFor(given[0], Array.isArray(given[1]) ? given[1][1] : given[1]); }
		return ask('codered/run', { id, arguments: args?.value ?? args ?? [] }).then(r => { if (r === null || r === undefined) { throw new Error(`command '${id}' not found`); } return undefined; });
	},
	'MainThreadMessageService.$showMessage': async (severity, message, _o, choices) => {
		const type = severity === 3 ? 1 : severity === 2 ? 2 : 3;
		if (!choices?.length) { note('window/showMessage', { type, message }); return undefined; }
		const r = await ask('window/showMessageRequest', { type, message, actions: choices.map((c: any) => ({ title: c.title })) });
		return choices.find((c: any) => c.title === r?.title)?.handle;
	},
	'MainThreadDiagnostics.$changeMany': (owner, entries) => {
		const by = wrongs.get(owner) ?? new Map(); wrongs.set(owner, by); const keys = new Set<string>();
		for (const [u, list] of entries) { const k = URI.revive(u).toString(); keys.add(k); if (list?.length) { by.set(k, list); } else { by.delete(k); } }
		showWrongs(keys);
	},
	'MainThreadTextEditors.$registerTextEditorDecorationType': (_ext, key, options) => addType(key, options),
	'MainThreadTextEditors.$removeTextEditorDecorationType': key => { for (const uri of dropType(key)) { note('codered/decorations', { uri, key, looks: [], marks: [] }); } },
	'MainThreadTextEditors.$trySetDecorations': (id, key, items) => draw(id, key, items),
	'MainThreadTextEditors.$trySetDecorationsFast': (id, key, n: number[]) => { const items: any[] = []; for (let i = 0; i + 3 < n.length; i += 4) { items.push({ range: { startLineNumber: n[i], startColumn: n[i + 1], endLineNumber: n[i + 2], endColumn: n[i + 3] } }); } draw(id, key, items); },
	'MainThreadDiagnostics.$clear': owner => { const k = [...(wrongs.get(owner)?.keys() ?? [])]; wrongs.delete(owner); showWrongs(k); },
	'MainThreadDocuments.$tryOpenDocument': async u => {
		const uri = URI.revive(u); const k = uri.toString();
		if (!open.has(k)) { const text = await disk(() => fs.promises.readFile(real(uri), 'utf8')); addDoc(uri, languageOf(uri.fsPath), 1, text, false); }
		return uri;
	},
	'MainThreadDocuments.$trySaveDocument': u => ask('codered/save', { uri: URI.revive(u).toString() }).then(r => !!r),
	'MainThreadBulkEdits.$tryApplyWorkspaceEdit': dto => ask('workspace/applyEdit', { edit: workspaceEdit(dto.value ?? dto) }).then(r => !!r?.applied),
	'MainThreadStorage.$initializeExtensionStorage': (shared, id) => readText(kept(shared, id)),
	'MainThreadStorage.$setValue': (shared, id, v) => writeText(kept(shared, id), JSON.stringify(v)),
	// Kept for this run only: nothing secret is written to disk in the clear.
	'MainThreadSecretState.$getPassword': (id, k) => secrets.get(id + '\0' + k),
	'MainThreadSecretState.$setPassword': (id, k, v) => { secrets.set(id + '\0' + k, v); },
	'MainThreadSecretState.$deletePassword': (id, k) => { secrets.delete(id + '\0' + k); },
	'MainThreadSecretState.$getKeys': id => [...secrets.keys()].filter(k => k.startsWith(id + '\0')).map(k => k.slice(id.length + 1)),
	'MainThreadFileSystem.$stat': u => disk(async () => { const s = await fs.promises.stat(real(u)); return { type: kindOf(s), ctime: s.ctimeMs, mtime: s.mtimeMs, size: s.size }; }),
	'MainThreadFileSystem.$readdir': u => disk(async () => (await fs.promises.readdir(real(u), { withFileTypes: true })).map(e => [e.name, kindOf(e)])),
	'MainThreadFileSystem.$readFile': u => disk(async () => VSBuffer.wrap(await fs.promises.readFile(real(u)))),
	'MainThreadFileSystem.$writeFile': (u, b) => disk(() => fs.promises.writeFile(real(u), b.buffer)),
	'MainThreadFileSystem.$mkdir': u => disk(async () => { await fs.promises.mkdir(real(u), { recursive: true }); }),
	'MainThreadFileSystem.$delete': (u, o) => disk(() => fs.promises.rm(real(u), { recursive: !!o?.recursive })),
	'MainThreadFileSystem.$rename': (u, to, o) => disk(async () => { if (!o?.overwrite && fs.existsSync(real(to))) { throw Object.assign(new Error('File exists'), { code: 'EEXIST' }); } await fs.promises.rename(real(u), real(to)); }),
	'MainThreadFileSystem.$copy': (u, to, o) => disk(() => fs.promises.cp(real(u), real(to), { recursive: true, force: !!o?.overwrite, errorOnExist: !o?.overwrite })),
	'MainThreadStatusBar.$setEntry': (id, _s, _e, name, text, tooltip, _h, cmd, c, b, left, priority, a11y) => note('codered/status', {
		id, name: name ?? '', text: text ?? '', parts: statusParts(text ?? ''),
		tooltip: plainly((typeof tooltip === 'string' ? tooltip : tooltip?.value ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')).replace(/\s+/g, ' ').slice(0, 500),
		command: cmd?.id ?? '', arguments: cmd?.arguments?.length ? cmd.arguments : undefined,
		inkDark: color(c, 'dark'), inkLight: color(c, 'light'), bgDark: color(b, 'dark'), bgLight: color(b, 'light'),
		left: !!left, priority: priority ?? 0, aria: a11y?.label ?? '',
	}),
	'MainThreadStatusBar.$disposeEntry': id => note('codered/status', { id, text: '' }),
	'MainThreadOutputService.$register': (label, file) => { const id = `out${nextAsk++}`; note('codered/output', { id, label, file: URI.revive(file).fsPath }); return id; },
	'MainThreadLanguageFeatures.$unregister': handle => { const i = offers.findIndex(o => o.handle === handle); if (i >= 0) { offers.splice(i, 1); stirred = Date.now(); offered(); } },
	'MainThreadExtensionService.$onExtensionActivationError': (id, e) => { log(`${id.value} couldn't start: ${e?.stack ?? e?.message}`); note('window/showMessage', { type: 1, message: `The extension ${id.value} couldn't start. ${e?.message ?? ''}` }); },
	'MainThreadExtensionService.$onDidActivateExtension': id => log(`${id.value} started.`),
	'MainThreadErrors.$onUnexpectedError': e => log(`An extension failed: ${e?.stack ?? e?.message ?? e}`),
	'MainThreadConsole.$logExtensionHostMessage': m => log((m.arguments && (() => { try { return JSON.parse(m.arguments).join(' '); } catch { return m.arguments; } })()) || ''),
};
function draw(id: string, key: string, items: any[]) {
	const uri = id.slice(editorId('').length); if (!open.has(uri)) { return; }
	const had = hovers(uri); const d = decorate(uri, key, items); if (!d) { return; }
	for (const i of newIcons()) { note('codered/icon', i); }
	note('codered/decorations', d); if (had !== hovers(uri)) { offered(); }
}
const unknown = new Set<string>();
const commands = new Set<string>(); const secrets = new Map<string, string>(); const languages = new Set<string>(['plaintext']); const endings = new Map<string, string>();
const languageOf = (f: string) => endings.get(path.basename(f).toLowerCase()) ?? endings.get(path.extname(f).toLowerCase()) ?? 'plaintext';

// --- starting

let rpc: RPCProtocol | undefined; let child: ChildProcess | undefined; let wire: PersistentProtocol | undefined; let folderKey = 'none'; let trusted = false;
const host = (n: string): any => rpc!.getProxy((ExtHostContext as any)[n]);

/** Puts the words of package.nls.json where a manifest has `%name%`, as upstream does for every string in it. */
function translate(p: any, dir: string) {
	let words: any; try { words = JSON.parse(fs.readFileSync(path.join(dir, 'package.nls.json'), 'utf8').replace(/^\ufeff/, '')); } catch { return; }
	const walk = (o: any) => { for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (v.length > 2 && v.startsWith('%') && v.endsWith('%')) { const w = words[v.slice(1, -1)]; const t = typeof w === 'string' ? w : w?.message; if (typeof t === 'string') { o[k] = t; } } } else if (v && typeof v === 'object') { walk(v); } } };
	walk(p);
}

function readExtensions(extraOff: string[] = []) {
	const out: any[] = []; let names: string[] = [];
	try { names = fs.readdirSync(extensionsDir).sort(); } catch { }
	// Those turned off, as extension_off.blood keeps them (globally and per-workspace).
	let off: string[] = []; try { off = [JSON.parse(fs.readFileSync(path.join(extensionsDir, '.disabled.json'), 'utf8'))].flat().map(x => String(x).toLowerCase()); } catch { }
	for (const id of extraOff) { const s = String(id).toLowerCase(); if (s && !off.includes(s)) { off.push(s); } }
	for (const n of names) {
		const dir = path.join(extensionsDir, n);
		try {
			const p = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')); if (!p.publisher || !p.name || off.includes(`${p.publisher}.${p.name}`.toLowerCase())) { continue; }
			translate(p, dir); addColors(p.contributes?.colors);
			for (const l of p.contributes?.languages ?? []) { languages.add(l.id); for (const e of [...(l.extensions ?? []), ...(l.filenames ?? [])]) { endings.set(e.toLowerCase(), l.id); } }
			const limited = p.capabilities?.untrustedWorkspaces?.supported;
			if (!trusted && limited !== true && limited !== 'limited') { continue; }
			const id = new ExtensionIdentifier(`${p.publisher}.${p.name}`);
			out.push({ ...p, id: id.value, identifier: id, isBuiltin: false, isUserBuiltin: false, isUnderDevelopment: false, extensionLocation: URI.file(dir), targetPlatform: 'undefined', preRelease: false, enabledApiProposals: [] });
		} catch (e) { log(`${n}: ${e}`); }
	}
	return out;
}

function activation(p: any) {
	const c = p.contributes ?? {}; const list = (v: any) => Array.isArray(v) ? v : v ? [v] : [];
	return [...new Set([...(p.activationEvents ?? []), ...Object.values<any>(c.views ?? {}).flat().filter((x: any) => x?.id).map((x: any) => `onView:${x.id}`), ...list(c.commands).map((x: any) => `onCommand:${x.command}`), ...list(c.languages).filter((x: any) => x.configuration).map((x: any) => `onLanguage:${x.id}`)])];
}

const model = (): any => ({ contents: {}, keys: [], overrides: [] });
function put(m: any, key: string, value: any) { let o = m.contents; const ks = key.split('.'); for (const k of ks.slice(0, -1)) { if (typeof o[k] !== 'object' || o[k] === null) { o[k] = {}; } o = o[k]; } o[ks.at(-1)!] = value; if (!m.keys.includes(key)) { m.keys.push(key); } }
function settings(all: any[], given: any) {
	const defaults = model();
	for (const p of all) {
		for (const c of [p.contributes?.configuration ?? []].flat()) { for (const [k, v] of Object.entries<any>(c.properties ?? {})) { put(defaults, k, v.default !== undefined ? v.default : ({ string: '', boolean: false, number: 0, integer: 0, array: [], object: {} } as any)[[v.type].flat()[0]] ?? null); } }
	}
	const layer = (from: any) => {
		const m = model();
		for (const [k, v] of Object.entries<any>(from ?? {})) {
			if (!k.startsWith('[')) { put(m, k, v); continue; }
			const o = model(); for (const [x, y] of Object.entries(v ?? {})) { put(o, x, y); }
			m.overrides.push({ identifiers: [...k.matchAll(/\[([^\]]+)\]/g)].map(x => x[1]), contents: o.contents, keys: o.keys });
		}
		return m;
	};
	for (const [k, v] of Object.entries(given?.defaults ?? {})) { put(defaults, k, v); }
	return { defaults, policy: model(), application: model(), userLocal: layer(given?.user), userRemote: model(), workspace: layer(given?.workspace), folders: [], configurationScopes: [] };
}

let extensions: any[] = [];
async function start(params: any) {
	const given = params.initializationOptions ?? {}; trusted = given.trusted === true;
	const folders = (params.workspaceFolders ?? []).map((f: any, index: number) => ({ uri: URI.parse(f.uri), name: f.name, index }));
	tops = folders.map((f: any) => f.uri.fsPath); folderKey = folders.length ? Buffer.from(folders[0].uri.toString()).toString('base64url').slice(-60) : 'none';
	extensions = readExtensions(Array.isArray(given.disabled) ? given.disabled : []);
	await fs.promises.mkdir(home, { recursive: true });
	const events: any = {}; for (const e of extensions) { events[ExtensionIdentifier.toKey(e.identifier)] = activation(e); }
	// A socket of our own in a folder only this person can enter.
	const room = fs.mkdtempSync(path.join(os.tmpdir(), 'codered-')); const sock = process.platform === 'win32' ? `\\\\.\\pipe\\codered-${process.pid}-${Math.random().toString(36).slice(2)}` : path.join(room, 's');
	const at = (n: string) => URI.file(path.join(home, n));
	const rootDir = path.join(home, 'root');
	const rgBinary = findRipgrep(hostFile);
	prepareAppRoot(rootDir, rgBinary);
	const env: NodeJS.ProcessEnv = { ...process.env, VSCODE_EXTHOST_IPC_HOOK: sock, VSCODE_HANDLES_UNCAUGHT_ERRORS: 'true' };
	if (rgBinary) {
		const nodeModules = path.join(rootDir, 'node_modules');
		env.NODE_PATH = env.NODE_PATH ? `${env.NODE_PATH}${path.delimiter}${nodeModules}` : nodeModules;
		const pathKey = Object.keys(env).find(k => k.toUpperCase() === 'PATH') ?? 'PATH';
		const rgBinDir = path.join(nodeModules, '@vscode', 'ripgrep', 'bin');
		env[pathKey] = env[pathKey] ? `${env[pathKey]}${path.delimiter}${rgBinDir}` : rgBinDir;
	}
	await new Promise<void>((done, failed) => {
		const late = setTimeout(() => failed(new Error('The extension host did not start in time.')), 20000);
		const server = net.createServer(s => {
			server.close(); fs.rmSync(room, { recursive: true, force: true });
			wire = new PersistentProtocol({ socket: new NodeSocket(s, 'codered') });
			const sub = wire.onMessage(m => {
				if (isMessageOfType(m, MessageType.Ready)) {
					wire!.send(VSBuffer.fromString(JSON.stringify({
						version: given.version ?? '1.152.0', quality: 'stable', parentPid: process.pid,
						environment: { isExtensionDevelopmentDebug: false, appName: 'CodeRed', appHost: 'desktop', appRoot: at('root'), appLanguage: 'en', isExtensionTelemetryLoggingOnly: false, appUriScheme: 'codered', globalStorageHome: at('globalStorage'), workspaceStorageHome: at('workspaceStorage') },
						workspace: folders.length ? { id: folderKey, name: folders[0].name } : undefined,
						extensions: { versionId: 1, allExtensions: extensions, activationEvents: events, myExtensions: extensions.map(e => e.identifier) },
						telemetryInfo: { sessionId: '', machineId: '', sqmId: '', devDeviceId: '', firstSessionDate: '' }, logLevel: 3, loggers: [], logsLocation: at('logs'), autoStart: false,
						remote: { isRemote: false, authority: undefined, connectionData: null }, consoleForward: { includeStack: false, logNative: false }, uiKind: 1,
					})));
				} else if (isMessageOfType(m, MessageType.Initialized)) { sub.dispose(); clearTimeout(late); done(); }
			});
		});
		server.listen(sock, () => {
			child = spawn(process.execPath, ['--no-install', hostFile], { env, stdio: ['ignore', 'pipe', 'pipe'] });
			for (const o of [child.stdout!, child.stderr!]) { o.on('data', b => process.stderr.write(b)); }
			child.on('exit', code => { clearTimeout(late); failed(new Error(`The extension host stopped (${code}).`)); process.stderr.write(`The extension host stopped (${code}).\n`); setTimeout(() => process.exit(code ?? 1), 100); });
		});
	});
	rpc = new RPCProtocol(wire!);
	for (const [name, id] of Object.entries<any>(MainContext)) {
		rpc.set(id, new Proxy({}, {
			get: (_t, m: any) => typeof m !== 'string' || m === 'then' ? undefined : (...a: any[]) => {
				const k = `${name}.${m}`; if (serves[k]) { return serves[k](...a); }
				if (name === 'MainThreadLanguageFeatures' && WHAT[m]) { offers.push({ kind: WHAT[m], handle: a[0], selector: a[1], more: a.slice(2) }); stirred = Date.now(); offered(); return undefined; }
				if (!unknown.has(k)) { unknown.add(k); note('codered/missing', { what: k }); }
				return undefined;
			}
		}) as any);
	}
	const all = settings(extensions, given.settings); const inside = (o: any, key: string) => key.split('.').reduce((x, k) => x?.[k], o);
	readyAsks(note, host); readyWebviews({ note, host, run: runCommand, log, roots: () => tops, extensionRoots: () => extensions.map(e => e.extensionLocation.fsPath), viewName: viewTitle, onViewMeta: refreshViewMeta, sign }); readViews(extensions, { fonts: path.join(home, 'fonts'), note, host, wake, log, run: runCommand, setting: k => inside(all.workspace.contents, k) ?? inside(all.userLocal.contents, k) ?? inside(all.defaults.contents, k) }, folders.length, trusted);
	host('ExtHostConfiguration').$initializeConfiguration(all);
	host('ExtHostWorkspace').$initializeWorkspace(folders.length ? { id: folderKey, name: folders[0].name, folders } : null, 'editor', trusted);
	await host('ExtHostExtensionService').$startExtensionHost({ versionId: 1, toRemove: [], toAdd: [], addActivationEvents: {}, myToRemove: [], myToAdd: [] });
}

/** Says which files have an editor, and which one is in front: linters look only at those. */
const shown: string[] = []; let front = '';
const editorId = (k: string) => `codered-${k}`;
function show(k: string, there: boolean) {
	const i = shown.indexOf(k); const delta: any = {};
	if (there && i < 0) {
		shown.push(k); delta.addedEditors = [{ id: editorId(k), documentUri: open.get(k)!.uri, options: { tabSize: 4, indentSize: 4, originalIndentSize: 'tabSize', insertSpaces: true, cursorStyle: 1, lineNumbers: 1 }, selections: [{ selectionStartLineNumber: 1, selectionStartColumn: 1, positionLineNumber: 1, positionColumn: 1 }], visibleRanges: [{ startLineNumber: 1, startColumn: 1, endLineNumber: open.get(k)!.lines.length, endColumn: 1 }], editorPosition: 0 }];
	} else if (!there && i >= 0) { shown.splice(i, 1); delta.removedEditors = [editorId(k)]; }
	front = there ? k : front === k ? shown.at(-1) ?? '' : front; delta.newActiveEditor = front ? editorId(front) : null;
	host('ExtHostEditorTabs').$acceptEditorTabModel([{ isActive: true, viewColumn: 0, groupId: 1, tabs: shown.map(u => ({ id: editorId(u), label: path.posix.basename(open.get(u)?.uri.path ?? u), input: { kind: 1, uri: URI.parse(u) }, editorId: 'default', isActive: u === front, isPinned: false, isPreview: false, isDirty: !!open.get(u)?.dirty })) }]);
	host('ExtHostDocumentsAndEditors').$acceptDocumentsAndEditorsDelta(delta); inFront();
}
/** What conditions ask about the file in front. */
function inFront() {
	const d = open.get(front); const at = d?.uri.path ?? '';
	for (const [k, v] of Object.entries({ editorIsOpen: !!d, editorFocus: !!d, editorTextFocus: !!d, textInputFocus: !!d, editorReadonly: false, editorLangId: d?.lang, resourceLangId: d?.lang, resourceScheme: d?.uri.scheme, resourceFilename: d && path.posix.basename(at), resourceExtname: d && path.posix.extname(at), resourcePath: d && at, resource: d?.uri.toString(), resourceSet: !!d, isFileSystemResource: d?.uri.scheme === 'file', activeEditor: d && 'workbench.editors.files.textFileEditor' })) { setFact(k, v); }
}

/** Extensions that are starting. What's asked meanwhile waits for them, for five seconds at most. */
const waking = new Set<Promise<any>>();
function wake(event: string): Promise<any> {
	const p: Promise<any> = host('ExtHostExtensionService').$activateByEvent(event, 0).catch((e: any) => log(String(e))).finally(() => waking.delete(p));
	waking.add(p); return p;
}
const born = Date.now();
/** Some extensions register only a while after they say they have started. */
async function formatting(d: Open) { for (let n = 0; n < 30 && Date.now() - born < 20000 && !fitting('format', d).length && !fitting('formatRange', d).length; n++) { await new Promise(y => setTimeout(y, 100)); } }
const awake = () => waking.size ? Promise.race([Promise.all([...waking]), new Promise(y => setTimeout(y, 5000))]) : undefined;
function addDoc(uri: URI, lang: string, version: number, text: string, dirty: boolean) {
	const eol = text.includes('\r\n') ? '\r\n' : '\n'; const d = { uri, lang, version, lines: text.split(/\r\n|\n|\r/), eol, dirty }; open.set(uri.toString(), d);
	host('ExtHostDocumentsAndEditors').$acceptDocumentsAndEditorsDelta({ addedDocuments: [{ uri, versionId: version, lines: d.lines, EOL: eol, languageId: lang, isDirty: dirty, encoding: 'utf8' }] });
	return d;
}

function noted(method: string, p: any) {
	if (method === 'exit') { leave(); return; }
	if (method === '$/cancelRequest') { running.get(p.id)?.cancel(); return; }
	if (!rpc) { return; }
	if (method === 'initialized') {
		const tops = new Set<string>(extensions.flatMap(activation)); for (const e of ['*', 'onStartupFinished']) { if (tops.has(e)) { wake(e); } }
		for (const e of tops) { if (e.startsWith('workspaceContains:')) { contains(e); } } return;
	}
	if (method === 'codered/watch') { watch(p.views); return; }
	const failed = (e: any) => { log(String(e?.stack ?? e)); note('window/showMessage', { type: 1, message: e?.message ?? String(e) }); };
	if (method === 'codered/do') { runCommand(p.command, p.arguments ?? []).catch(failed); return; }
	if (method === 'codered/answer') { answered(p).catch(failed); return; }
	if (method === 'codered/press') { press(p).catch(failed); return; }
	if (method === 'codered/webviewAct') { webviewAct(p).catch(failed); return; }
	if (method === 'codered/webviewRevive') { reviveWebview(p).catch(failed); return; }
	const k = p.textDocument && URI.parse(p.textDocument.uri).toString(); const d = k && open.get(k);
	if (method === 'textDocument/didOpen') {
		const t = p.textDocument; if (d) { show(k, false); forget(k); host('ExtHostDocumentsAndEditors').$acceptDocumentsAndEditorsDelta({ removedDocuments: [d.uri] }); }
		addDoc(URI.parse(t.uri), t.languageId, t.version, t.text, false); show(k, true); wake(`onLanguage:${t.languageId}`); wake('onLanguage'); offered();
	} else if (method === 'textDocument/didChange' && d) {
		const was = d.lines; const text = p.contentChanges.at(-1).text as string; const now = text.split(/\r\n|\n|\r/);
		let a = 0; while (a < was.length && a < now.length && was[a] === now[a]) { a++; }
		let b = 0; while (b < was.length - a && b < now.length - a && was[was.length - 1 - b] === now[now.length - 1 - b]) { b++; }
		d.version = p.textDocument.version; d.lines = now; d.dirty = true;
		const changes: any[] = [];
		if (a < was.length || a < now.length) {
			// Whole lines, from the end of the one before where there is one.
			const from = a > 0 ? { line: a - 1, ch: was[a - 1].length } : { line: 0, ch: 0 }; const last = was.length - b - 1;
			const to = last >= a ? { line: last, ch: was[last].length } : from; const mid = now.slice(a, now.length - b);
			let put = (a > 0 && mid.length ? d.eol : '') + mid.join(d.eol); if (a === 0 && last < a && mid.length) { put += d.eol; }
			let end = to; if (a === 0 && !mid.length && last >= a && last + 1 < was.length) { end = { line: last + 1, ch: 0 }; }
			const off = (x: any) => was.slice(0, x.line).reduce((n, l) => n + l.length + d.eol.length, 0) + x.ch;
			changes.push({ range: { startLineNumber: from.line + 1, startColumn: from.ch + 1, endLineNumber: end.line + 1, endColumn: end.ch + 1 }, rangeOffset: off(from), rangeLength: off(end) - off(from), text: put });
		}
		host('ExtHostDocuments').$acceptModelChanged(d.uri, { changes, eol: d.eol, versionId: d.version, isUndoing: false, isRedoing: false, isFlush: false, isEolChange: false }, true);
	} else if (method === 'textDocument/didSave' && d) { d.dirty = false; host('ExtHostDocuments').$acceptModelSaved(d.uri); }
	else if (method === 'codered/front' && d) { show(k, true); }
	else if (method === 'codered/cursors' && d && shown.includes(k)) {
		const at = (x: any) => ({ line: Math.min(x.line, d.lines.length - 1), character: x.character });
		const selections = p.selections.map((s: any) => { const a = pos(at(s.anchor)), h = pos(at(s.active)); return { selectionStartLineNumber: a.lineNumber, selectionStartColumn: a.column, positionLineNumber: h.lineNumber, positionColumn: h.column }; });
		if (k === front) { setFact('editorHasSelection', p.selections.some((s: any) => s.anchor.line !== s.active.line || s.anchor.character !== s.active.character)); setFact('editorHasMultipleSelections', p.selections.length > 1); }
		host('ExtHostEditors').$acceptEditorPropertiesChanged(editorId(k), { options: null, selections: { selections, source: undefined }, visibleRanges: null });
	}
	else if (method === 'textDocument/didClose' && d) { show(k, false); open.delete(k); forget(k); host('ExtHostDocumentsAndEditors').$acceptDocumentsAndEditorsDelta({ removedDocuments: [d.uri] }); }
}
async function contains(event: string) {
	const glob = event.slice('workspaceContains:'.length); if (/[*?{[]/.test(glob) ? (await findFiles(tops, [glob], ['**/node_modules'], 1)).length : tops.some(t => fs.existsSync(path.join(t, glob)))) { wake(event); }
}

const k_ = (d: Open) => d.uri.toString();
// Answers are given back by these, since what CodeRed holds on to has to be plain data.
const list = async (kind: string, d: Open, f: (h: number) => Promise<any>) => (await Promise.all(fitting(kind, d).map(o => f(o.handle).then(v => ({ v, h: o.handle })).catch(e => { log(String(e)); return undefined; })))).filter(x => x?.v) as { v: any; h: number }[];

async function answer(method: string, p: any, token: CancellationToken): Promise<any> {
	if (method === 'initialize') { await start(p); return { capabilities: { positionEncoding: 'utf-16', textDocumentSync: { openClose: true, change: 1, save: true }, completionProvider: { resolveProvider: true }, codeActionProvider: { resolveProvider: true }, hoverProvider: true, documentFormattingProvider: true, documentRangeFormattingProvider: true, definitionProvider: true, declarationProvider: true, implementationProvider: true, typeDefinitionProvider: true, referencesProvider: true, renameProvider: true }, serverInfo: { name: 'extensions' } }; }
	if (method === 'shutdown') { return null; }
	const F = host('ExtHostLanguageFeatures');
	if (method === 'workspace/executeCommand') { await wake(`onCommand:${p.command}`); if (!commands.has(p.command)) { return serves['MainThreadCommands.$executeCommand'](p.command, p.arguments); } await host('ExtHostCommands').$executeContributedCommand(p.command, ...(p.arguments ?? [])); return null; }
	if (method === 'completionItem/resolve') {
		const r = p.data?.id && await F.$resolveCompletionItem(p.data.h, p.data.id, token); if (!r) { return p; }
		return { ...p, detail: r.c ?? p.detail, documentation: md(r.d) ?? p.documentation, additionalTextEdits: r.l?.map(edit) ?? p.additionalTextEdits };
	}
	if (method === 'codeAction/resolve') { const r = p.data?.id && await F.$resolveCodeAction(p.data.h, p.data.id, token); return r ? { ...p, edit: r.edit ? workspaceEdit(r.edit) : p.edit, command: r.command ? command(r.command) : p.command } : p; }
	const d = open.get(URI.parse(p.textDocument?.uri ?? 'file:///').toString()); if (!d) { return null; }
	await awake();
	const at = p.position && pos(p.position); const o = p.options && { tabSize: p.options.tabSize, insertSpaces: p.options.insertSpaces };
	switch (method) {
		case 'textDocument/formatting': {
			await formatting(d);
			// As upstream: the one chosen in settings, or else the best fit.
			const once = async () => { const named = (x: Offer) => x.more[0]?.value.toLowerCase() === p.by?.toLowerCase(); const f = fitting('format', d), rs = fitting('formatRange', d); const r = f.some(named) ? undefined : rs.find(named) ?? (f.length ? undefined : rs[0]);
			const whole = { startLineNumber: 1, startColumn: 1, endLineNumber: d.lines.length, endColumn: d.lines.at(-1)!.length + 1 };
			const e = !r && f.length ? await F.$provideDocumentFormattingEdits((f.find(named) ?? f[0]).handle, d.uri, o, token) : r && await F.$provideDocumentRangeFormattingEdits(r.handle, d.uri, whole, o, token);
			return e; };
			// Prettier takes itself back and registers anew as it starts; what's asked in between gets nothing.
			let e = await once(); for (let n = 0; n < 6 && !e?.length && Date.now() - stirred < 1000; n++) { await new Promise(y => setTimeout(y, 150)); e = await once(); }
			return e?.map(edit) ?? null;
		}
		case 'textDocument/rangeFormatting': { const fs_ = fitting('formatRange', d); const f = fs_.find(x => x.more[0]?.value.toLowerCase() === p.by?.toLowerCase()) ?? fs_[0]; return f && (await F.$provideDocumentRangeFormattingEdits(f.handle, d.uri, range(p.range), o, token))?.map(edit); }
		case 'textDocument/hover': {
			const got = await list('hover', d, h => F.$provideHover(h, d.uri, at, undefined, token)); for (const g of got) { F.$releaseHover(g.h, g.v.id); }
			const own = hoverAt(k_(d), at!);
			const text = [...own.texts, ...got.flatMap(g => g.v.contents.map((c: any) => c.value)).filter((t: string) => t?.trim())]; const where = got[0]?.v.range ?? own.range; return text.length ? { contents: { kind: 'markdown', value: text.join('\n\n---\n\n') }, range: where && back(where) } : null;
		}
		case 'textDocument/completion': {
			const context = { triggerKind: (p.context?.triggerKind ?? 1) - 1, triggerCharacter: p.context?.triggerCharacter };
			const from = context.triggerKind === 1 ? fitting('completion', d).filter(x => x.more[0]?.includes(context.triggerCharacter)).map(x => x.handle) : undefined;
			const got = await list('completion', d, h => from && !from.includes(h) ? Promise.resolve(undefined) : F.$provideCompletionItems(h, d.uri, at, context, token));
			return {
				isIncomplete: got.some(g => g.v.c), items: got.flatMap(g => g.v.b.map((s: any) => {
					const label = typeof s.a === 'string' ? { label: s.a } : s.a; const r = s.j ?? g.v.a; const text = s.h ?? label.label;
					return {
						label: label.label, labelDetails: label.detail || label.description ? { detail: label.detail, description: label.description } : undefined, kind: KINDS[s.b] ?? 1, detail: s.c, documentation: md(s.d), sortText: s.e, filterText: s.f, preselect: s.g,
						insertTextFormat: (s.i ?? 0) & 4 ? 2 : 1, textEdit: r.insert ? { newText: text, insert: back(r.insert), replace: back(r.replace) } : { newText: text, range: back(r) },
						commitCharacters: s.k ? [...s.k] : undefined, additionalTextEdits: s.l?.map(edit), tags: s.m, command: s.o && { title: '', command: s.o, arguments: s.p ?? [] }, data: { h: g.h, id: s.x },
					};
				}))
			};
		}
		case 'textDocument/codeAction': {
			const got = await list('actions', d, h => F.$provideCodeActions(h, d.uri, range(p.range), { trigger: p.context?.triggerKind === 2 ? 2 : 1, only: p.context?.only?.[0] }, token));
			return got.flatMap(g => g.v.actions.filter((x: any) => !x.disabled).map((x: any) => ({ title: x.title, kind: x.kind, isPreferred: x.isPreferred, edit: x.edit && workspaceEdit(x.edit), command: command(x.command), data: { h: g.h, id: x.cacheId } })));
		}
		case 'textDocument/definition': case 'textDocument/declaration': case 'textDocument/implementation': case 'textDocument/typeDefinition': {
			const k = method.slice(13); const call = '$provide' + k[0].toUpperCase() + k.slice(1); return (await list(k, d, h => F[call](h, d.uri, at, token))).flatMap(g => g.v.map(place));
		}
		case 'textDocument/references': return (await list('references', d, h => F.$provideReferences(h, d.uri, at, { includeDeclaration: !!p.context?.includeDeclaration }, token))).flatMap(g => g.v.map(place));
		case 'textDocument/rename': {
			const f = fitting('rename', d)[0]; if (!f) { return null; }
			const r = await F.$provideRenameEdits(f.handle, d.uri, at, p.newName, token); if (r?.rejectReason) { throw new Error(r.rejectReason); } return r && workspaceEdit(r);
		}
	}
	throw new Error(`Extensions can't be asked for ${method} yet.`);
}
const K = CompletionItemKind as any;
const KINDS: Record<number, number> = {}; ['Text', 'Method', 'Function', 'Constructor', 'Field', 'Variable', 'Class', 'Interface', 'Module', 'Property', 'Unit', 'Value', 'Enum', 'Keyword', 'Snippet', 'Color', 'File', 'Reference', 'Folder', 'EnumMember', 'Constant', 'Struct', 'Event', 'Operator', 'TypeParameter'].forEach((n, i) => { KINDS[K[n]] = i + 1; });

let leaving = false;
/** Lets extensions finish, for up to five seconds as upstream does. */
function leave() {
	if (leaving) { return; }
	leaving = true;
	clearWebviews();
	try { wire?.send(createMessageOfType(MessageType.Terminate)); } catch { }
	if (!child || child.exitCode !== null) { process.exit(0); }
	child.removeAllListeners('exit'); child.on('exit', () => process.exit(0)); setTimeout(() => { child?.kill('SIGKILL'); process.exit(0); }, 5000);
}
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP'] as const) { process.on(s, leave); }
