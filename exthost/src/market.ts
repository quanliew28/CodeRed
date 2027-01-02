/* Finds, installs, updates and removes extensions from Open VSX. CodeRed has no way to the network
   itself, so it runs this with Bun when the person asks. Says what it did as lines of JSON.

   market.js search TEXT | install DIR ID... | update DIR | remove DIR ID | list DIR | check DIR */
import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { inflateRawSync } from 'zlib';

const SITE = process.env.CODERED_MARKET ?? 'https://open-vsx.org'; const API = '1.152.0'; const MARK = '.codered-install.json';
const MOST_BYTES = 400e6, MOST_UNPACKED = 1500e6, MOST_FILES = 60000;
const say = (o: object) => console.log(JSON.stringify(o));
const ID = /^[a-z0-9][\w-]*\.[a-z0-9][\w.-]*$/i;

async function get(url: string, most: number, wait: number): Promise<Buffer> {
	if (new URL(url).origin !== new URL(SITE).origin) { throw new Error(`${url} isn't on ${SITE}.`); }
	const r = await fetch(url, { headers: { 'User-Agent': 'extension-installer' }, signal: AbortSignal.timeout(wait) });
	if (!r.ok) { throw new Error(r.status === 404 ? 'Open VSX has no such extension.' : `Open VSX answered ${r.status}.`); }
	const parts: Uint8Array[] = []; let n = 0; for await (const p of r.body as any) { n += p.length; if (n > most) { throw new Error('The download is too big.'); } parts.push(p); }
	return Buffer.concat(parts);
}
const json = async (p: string) => JSON.parse((await get(SITE + p, 20e6, 20000)).toString());

export function platform() {
	const cpu = process.arch === 'arm' ? 'armhf' : process.arch;
	const os_ = process.platform === 'linux' && fs.existsSync('/etc/alpine-release') ? 'alpine' : process.platform;
	return `${os_}-${cpu}`;
}
const newer = (a: string, b: string) => { const n = (v: string) => v.split(/[-+]/)[0].split('.').map(Number); const [x, y] = [n(a), n(b)]; for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) { return (x[i] || 0) > (y[i] || 0); } } return false; };
/** Whether an extension that asks for `engine` runs on the version of the API we have. */
export const runs = (engine: string | undefined) => { const v = /(\d+)\.(\d+|x)\.(\d+|x)/.exec(engine ?? '')?.[0].replace(/x/g, '0'); return !v || !newer(v, API); };

/** The files of a .vsix under `extension/`, each with where it goes; refuses names that leave the folder. */
export function unpack(z: Buffer): { name: string; data: Buffer; run: boolean }[] {
	let e = z.length - 22; while (e >= 0 && z.readUInt32LE(e) !== 0x06054b50) { e--; } if (e < 0) { throw new Error('The download is not a .vsix file.'); }
	const count = z.readUInt16LE(e + 10); let at = z.readUInt32LE(e + 16); if (count > MOST_FILES) { throw new Error('The extension has too many files.'); }
	const out: { name: string; data: Buffer; run: boolean }[] = []; let total = 0;
	for (let i = 0; i < count; i++) {
		if (z.readUInt32LE(at) !== 0x02014b50) { throw new Error('The .vsix file is damaged.'); }
		const how = z.readUInt16LE(at + 10), packed = z.readUInt32LE(at + 20), size = z.readUInt32LE(at + 24), n = z.readUInt16LE(at + 28), skip = z.readUInt16LE(at + 30) + z.readUInt16LE(at + 32), mode = z.readUInt32LE(at + 38) >>> 16, local = z.readUInt32LE(at + 42);
		const name = z.subarray(at + 46, at + 46 + n).toString('utf8'); at += 46 + n + skip;
		if (!name.startsWith('extension/') || name.endsWith('/')) { continue; }
		const to = name.slice(10); if ((mode & 0o170000) === 0o120000) { throw new Error(`The extension holds a link: ${to}`); }
		if (!to || /[\\\0:]/.test(to) || to.split('/').some(p => p === '' || p === '.' || p === '..')) { throw new Error(`The extension has a file with a bad name: ${to}`); }
		total += size; if (total > MOST_UNPACKED) { throw new Error('The extension is too big.'); }
		const from = local + 30 + z.readUInt16LE(local + 26) + z.readUInt16LE(local + 28); const raw = z.subarray(from, from + packed);
		if (how !== 0 && how !== 8) { throw new Error(`${to} is packed in a way we can't read.`); }
		const data = how === 0 ? raw : inflateRawSync(raw, { maxOutputLength: Math.max(size, 1) }); if (data.length !== size) { throw new Error(`${to} is damaged.`); }
		out.push({ name: to, data, run: (mode & 0o111) !== 0 });
	}
	return out;
}

interface Here { id: string; version: string; dir: string; ours: boolean; name: string }
export function here(dir: string): Here[] {
	const out: Here[] = []; let names: string[] = []; try { names = fs.readdirSync(dir).sort(); } catch { }
	for (const n of names) { try { const d = path.join(dir, n); const p = JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')); if (p.publisher && p.name) { out.push({ id: `${p.publisher}.${p.name}`, version: p.version, dir: d, ours: fs.existsSync(path.join(d, MARK)), name: p.displayName?.startsWith('%') ? p.name : p.displayName ?? p.name }); } } catch { } }
	return out;
}
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

async function install(dir: string, id: string, done: Set<string>, why?: string): Promise<void> {
	if (!ID.test(id)) { throw new Error(`"${id}" isn't the name of an extension.`); }
	if (done.has(id.toLowerCase())) { return; } done.add(id.toLowerCase());
	const dot = id.indexOf('.'); const at = `/api/${encodeURIComponent(id.slice(0, dot))}/${encodeURIComponent(id.slice(dot + 1))}`;
	let info = await json(at); const mine = platform(); const links = info.downloads ?? {};
	const target = links[mine] ? mine : links.universal ? 'universal' : Object.keys(links).length ? '' : 'universal';
	if (!target) { throw new Error(`${id} isn't made for this computer (${mine}).`); }
	if (target !== 'universal') { info = await json(`${at}/${target}`); }
	if (!runs(info.engines?.vscode)) { throw new Error(`${id} ${info.version} needs a newer VS Code (${info.engines.vscode}).`); }
	const was = here(dir).filter(h => same(h.id, id));
	if (was.some(h => h.version === info.version)) { say({ did: 'kept', id, version: info.version }); }
	else {
		if (was.some(h => !h.ours)) { throw new Error(`${id} was put in by hand, in ${was.find(h => !h.ours)!.dir}. Take it out first.`); }
		if (!info.files?.sha256) { throw new Error(`Open VSX gives no checksum for ${id}.`); }
		say({ doing: 'download', id, version: info.version, for: why });
		const [file, sum] = await Promise.all([get(info.files.download, MOST_BYTES, 300000), get(info.files.sha256, 1000, 20000)]);
		const want = sum.toString().trim().split(/\s+/)[0].toLowerCase(); const have = createHash('sha256').update(file).digest('hex');
		if (want !== have) { throw new Error(`The download of ${id} doesn't match its checksum, so it was thrown away.`); }
		const files = unpack(file); const p = JSON.parse(files.find(f => f.name === 'package.json')?.data.toString() ?? '{}');
		if (!same(`${p.publisher}.${p.name}`, id)) { throw new Error(`The download holds ${p.publisher}.${p.name}, not ${id}.`); }
		// Made whole beside the others, then put in place, so a stop halfway leaves what was there.
		fs.mkdirSync(dir, { recursive: true }); const room = fs.mkdtempSync(path.join(path.dirname(dir), '.installing-'));
		try {
			const made = path.join(room, 'new'); for (const f of files) { const to = path.join(made, ...f.name.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, f.data, { mode: f.run ? 0o755 : 0o644 }); }
			fs.writeFileSync(path.join(made, MARK), JSON.stringify({ id, version: info.version, sha256: have, from: SITE }) + '\n');
			for (const [i, h] of was.entries()) { fs.renameSync(h.dir, path.join(room, `old${i}`)); }
			try { fs.renameSync(made, path.join(dir, `${p.publisher}.${p.name}`.toLowerCase())); } catch (e) { for (const [i, h] of was.entries()) { fs.renameSync(path.join(room, `old${i}`), h.dir); } throw e; }
		} finally { fs.rmSync(room, { recursive: true, force: true }); }
		say({ did: was.length ? 'updated' : 'installed', id, version: info.version, was: was[0]?.version });
	}
	const refs = (v: any) => (v ?? []).map((d: any) => typeof d === 'string' ? d : `${d.namespace}.${d.extension}`).filter((d: string) => !/^vscode\./i.test(d));
	for (const d of [...refs(info.dependencies), ...refs(info.bundledExtensions)]) { try { await install(dir, d, done, id); } catch (e: any) { say({ failed: d, for: id, why: e.message }); } }
}

async function main([what, ...rest]: string[]) {
	if (what === 'search') {
		const r = await json(`/api/-/search?size=40&sortBy=relevance&query=${encodeURIComponent(rest.join(' '))}`);
		say({ found: r.extensions.filter((e: any) => !e.deprecated).map((e: any) => ({ id: `${e.namespace}.${e.name}`, name: e.displayName ?? e.name, about: e.description ?? '', version: e.version, downloads: e.downloadCount ?? 0, verified: !!e.verified })) }); return;
	}
	const dir = rest[0]; if (!dir || !path.isAbsolute(dir)) { throw new Error('Which folder?'); }
	if (what === 'list') { say({ here: here(dir) }); return; }
	if (what === 'check') {
		// A few at a time; one that can't be asked about doesn't hide the others.
		const todo = here(dir).filter(h => h.ours), updates: object[] = []; let bad = 0, why = '';
		await Promise.all(Array.from({ length: 6 }, async () => { for (let h; h = todo.shift();) { try {
			const dot = h.id.indexOf('.'), at = `/api/${encodeURIComponent(h.id.slice(0, dot))}/${encodeURIComponent(h.id.slice(dot + 1))}`; let info = await json(at); const mine = platform();
			if (info.downloads?.[mine]) { info = await json(`${at}/${mine}`); }
			if (newer(info.version, h.version) && runs(info.engines?.vscode)) { updates.push({ id: h.id, version: info.version }); }
		} catch (e: any) { bad++; why = e.name === 'TimeoutError' ? 'Open VSX took too long.' : e.message; } } }));
		say({ updates }); if (bad) { say({ failed: `${bad} not checked:`, why }); } return;
	}
	if (what === 'remove') {
		const h = here(dir).filter(x => same(x.id, rest[1] ?? '')); if (!h.length) { throw new Error(`${rest[1]} isn't installed.`); }
		if (h.some(x => !x.ours)) { throw new Error(`${rest[1]} was put in by hand, so CodeRed leaves it alone. It's in ${h.find(x => !x.ours)!.dir}.`); }
		for (const x of h) { fs.rmSync(x.dir, { recursive: true }); } say({ did: 'removed', id: h[0].id, version: h[0].version }); return;
	}
	const ids = what === 'install' ? rest.slice(1) : what === 'update' ? here(dir).filter(h => h.ours).map(h => h.id) : undefined; if (!ids) { throw new Error(`Can't ${what}.`); }
	const done = new Set<string>(); let bad = 0;
	for (const id of ids) { try { await install(dir, id, done); } catch (e: any) { bad++; say({ failed: id, why: e.name === 'TimeoutError' ? 'Open VSX took too long.' : e.message }); } }
	if (bad) { process.exitCode = 1; }
}
if (import.meta.main) { main(process.argv.slice(2)).catch((e: any) => { say({ failed: '', why: e.name === 'TimeoutError' ? 'Open VSX took too long.' : e.message }); process.exitCode = 1; }); }
