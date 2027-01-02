// bun exthost/test/market.test.ts : the installer against a shop of our own, with good and bad files.
import * as fs from 'fs'; import * as os from 'os'; import * as path from 'path'; import { createHash } from 'crypto'; import { deflateRawSync } from 'zlib';
function zip(files: [string, string, number?][]) {
	const a: Buffer[] = [], b: Buffer[] = []; let at = 0;
	for (const [n, t, mode] of files) {
		const name = Buffer.from(n), d = Buffer.from(t), z = deflateRawSync(d); const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(8, 8); l.writeUInt32LE(z.length, 18); l.writeUInt32LE(d.length, 22); l.writeUInt16LE(name.length, 26);
		const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(d.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(((mode ?? 0o100644) << 16) >>> 0, 38); c.writeUInt32LE(at, 42);
		a.push(l, name, z); b.push(c, name); at += 30 + name.length + z.length;
	}
	const dir = Buffer.concat(b), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(dir.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...a, dir, e]);
}
const pkg = (name: string, version = '1.0.0') => ['extension/package.json', JSON.stringify({ publisher: 'p', name, version })] as [string, string];
const shop: Record<string, { version: string; file: Buffer; sum?: string; more?: object }> = {
	'p/good': { version: '1.0.0', file: zip([pkg('good'), ['extension/bin/run', '#!/bin/sh\n', 0o100755], ['[Content_Types].xml', 'x']]), more: { dependencies: [{ namespace: 'p', extension: 'dep' }] } },
	'p/dep': { version: '1.0.0', file: zip([pkg('dep')]) }, 'p/sum': { version: '1.0.0', file: zip([pkg('sum')]), sum: '0'.repeat(64) },
	'p/out': { version: '1.0.0', file: zip([pkg('out'), ['extension/../../evil', 'x']]) }, 'p/link': { version: '1.0.0', file: zip([pkg('link'), ['extension/l', '/etc/passwd', 0o120777]]) },
	'p/liar': { version: '1.0.0', file: zip([pkg('other')]) }, 'p/new': { version: '1.0.0', file: zip([pkg('new')]), more: { engines: { vscode: '^9.0.0' } } }, 'p/far': { version: '1.0.0', file: zip([pkg('far')]), more: { downloads: { 'plan9-mips': 'x' } } },
};
const s = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch(r) {
	const u = new URL(r.url).pathname; const m = /^\/(api|file|sum)\/(p\/\w+)$/.exec(u); const x = m && shop[m[2]]; if (!x) { return new Response('', { status: 404 }); }
	if (m![1] === 'file') { return new Response(x.file); } if (m![1] === 'sum') { return new Response(x.sum ?? createHash('sha256').update(x.file).digest('hex')); }
	return Response.json({ version: x.version, files: { download: `${s.url.origin}/file/${m![2]}`, sha256: `${s.url.origin}/sum/${m![2]}` }, ...x.more });
} });
const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'market-'))); const dir = path.join(home, 'extensions'); const script = path.join(import.meta.dir, '../src/market.ts');
const run = async (...a: string[]) => { const p = Bun.spawn([process.execPath, script, ...a], { env: { ...process.env, CODERED_MARKET: s.url.origin }, stdout: 'pipe' }); const t = await new Response(p.stdout).text(); return { code: await p.exited, said: t.trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) }; };
let bad = 0; const check = (n: string, ok: boolean, got?: any) => { console.log(ok ? 'ok  ' : 'FAIL', n, ok ? '' : JSON.stringify(got)); if (!ok) { bad++; } };
let r = await run('install', dir, 'p.good'); check('installs, with what it needs', r.code === 0 && fs.existsSync(path.join(dir, 'p.good/package.json')) && fs.existsSync(path.join(dir, 'p.dep/package.json')), r);
if (process.platform !== 'win32') { check('programs in it can run', (fs.statSync(path.join(dir, 'p.good/bin/run')).mode & 0o111) !== 0); }
for (const [id, word] of [['p.sum', 'checksum'], ['p.out', 'bad name'], ['p.link', 'link'], ['p.liar', 'not p.liar'], ['p.new', 'newer'], ['p.far', "isn't made for"], ['p.none', 'no such'], ['../x', "isn't the name"]]) { r = await run('install', dir, id); check(`refuses ${id}`, r.code === 1 && r.said.at(-1).why.includes(word) && !fs.existsSync(path.join(dir, id)), r); }
check('nothing else is left behind', fs.readdirSync(home).join() === 'extensions' && fs.readdirSync(dir).sort().join() === 'p.dep,p.good', [fs.readdirSync(home), fs.readdirSync(dir)]);
shop['p/good'] = { ...shop['p/good'], version: '1.1.0' }; r = await run('check', dir); check('says what is old and changes nothing', r.code === 0 && r.said.some(x => x.updates?.length === 1 && x.updates[0].id === 'p.good' && x.updates[0].version === '1.1.0') && JSON.parse(fs.readFileSync(path.join(dir, 'p.good/package.json'), 'utf8')).version === '1.0.0', r);
shop['p/good'] = { ...shop['p/good'], version: '1.1.0', file: zip([pkg('good', '1.1.0')]) }; r = await run('update', dir); check('updates only what is old', r.said.some(x => x.did === 'updated' && x.was === '1.0.0') && r.said.some(x => x.did === 'kept') && !fs.existsSync(path.join(dir, 'p.good/bin')), r);
fs.mkdirSync(path.join(dir, 'mine')); fs.writeFileSync(path.join(dir, 'mine/package.json'), JSON.stringify({ publisher: 'p', name: 'sum', version: '0.1.0' })); r = await run('remove', dir, 'p.sum'); check('leaves alone what was put in by hand', r.code === 1 && fs.existsSync(path.join(dir, 'mine/package.json')), r);
r = await run('remove', dir, 'p.good'); check('removes', r.code === 0 && !fs.existsSync(path.join(dir, 'p.good')), r);
s.stop(true); fs.rmSync(home, { recursive: true, force: true }); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
