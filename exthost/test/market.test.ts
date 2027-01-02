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
let asked = 0, down = false;
const s = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch(r) {
	const u = new URL(r.url).pathname; asked++;
	if (u === '/icon/good') { return new Response(Buffer.from('\x89PNG and the rest', 'latin1')); } if (u === '/icon/page') { return new Response('<html>'); }
	if (u === '/log') { return new Response('# 1.0.0'); }
	if (u === '/readme') { return new Response('# Hello'); }
	if (down) { return new Response('', { status: 503 }); } if (/^\/api\/(esbenp|usernamehw)\//.test(u)) { const [, , namespace, name] = u.split('/'); return Response.json({ namespace, name, displayName: name.toUpperCase(), version: '1.0.0', averageRating: 4.833, license: 'MIT', timestamp: '2026-10-22T07:13:31Z', repository: 'git+https://x/y.git', files: { icon: `${s.url.origin}/icon/good`, readme: `${s.url.origin}/readme`, changelog: `${s.url.origin}/log` } }); }
	const m = /^\/(api|file|sum)\/(p\/\w+)$/.exec(u); const x = m && shop[m[2]]; if (!x) { return new Response('', { status: 404 }); }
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
const cache = path.join(home, 'cache'), kept = path.join(cache, 'featured.json');
down = true; r = await run('featured', cache); check('says why when nothing featured can be had', r.code === 1 && r.said[0].why.includes('503') && !fs.existsSync(kept), r); down = false;
r = await run('featured', cache); check('lists the featured ones in order, with icons', r.code === 0 && r.said[0].found.map((f: any) => f.id).join() === 'esbenp.prettier-vscode,usernamehw.errorlens' && r.said[0].found[0].icon.endsWith('/icon/good'), r);
const every = JSON.parse(await Bun.file(script).text().then(t => '[' + /const FEATURED = \[(.*)\]/.exec(t)![1].replace(/'/g, '"') + ']'));
fs.writeFileSync(kept, JSON.stringify({ site: s.url.origin, at: Date.now(), ids: every, found: [{ id: 'a.b' }] })); asked = 0; r = await run('featured', cache); check('asks once a day', asked === 0 && r.said[0].found[0].id === 'a.b', r);
fs.writeFileSync(kept, JSON.stringify({ site: s.url.origin, at: 0, ids: every, found: [{ id: 'a.b' }] })); down = true; r = await run('featured', cache); check('an old list does when the shop is down', r.code === 0 && asked > 0 && r.said[0].found[0].id === 'a.b', r); down = false;
const pic = `${s.url.origin}/icon/good`; r = await run('icons', cache, pic, `${s.url.origin}/icon/page`, `${s.url.origin}/icon/none`, 'https://example.com/x.png'); check('keeps only real pictures from the shop', r.code === 0 && r.said[0].icons.length === 1 && r.said[0].icons[0].url === pic && fs.existsSync(r.said[0].icons[0].file) && fs.readdirSync(path.join(cache, 'icons')).length === 1, r);
asked = 0; r = await run('icons', cache, pic); check('fetches an icon once', asked === 0 && r.said[0].icons.length === 1, r);
r = await run('details', cache, 'usernamehw.errorlens'); const pg = r.said[0].page; check('tells of one, with its README', r.code === 0 && pg.rating === '4.8' && pg.licence === 'MIT' && pg.updated === '2026-10-22' && pg.repository === 'https://x/y.git' && fs.readFileSync(pg.readme, 'utf8') === '# Hello' && fs.readFileSync(pg.changelog, 'utf8') === '# 1.0.0', r);
r = await run('details', cache, '../x'); check('tells of nothing with a bad name', r.code === 1 && r.said[0].why.includes("isn't the name"), r);
s.stop(true); fs.rmSync(home, { recursive: true, force: true }); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
