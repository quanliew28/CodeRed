import { chmodSync, cpSync, readFileSync, readdirSync, statSync, writeFileSync } from 'fs'; import { join, resolve } from 'path';
// bun exthost/build.ts TREE OUT : TREE is VS Code's source with ours in src/vs/codered and its packages installed.
// esbuild, as upstream: Bun's own bundler lets a namespace hide the class of the same name it uses.
const [tree, out] = process.argv.slice(2).map(p => resolve(p)); const esbuild = (await import(Bun.resolveSync('esbuild', tree))).default;
// What the host needs that Bun lacks, changed while bundling so upstream's files stay as they are.
const patches: [RegExp, (s: string) => string][] = [
  [/base\/node\/nodeCompileCache\.ts$/, () => `export function markNodeCompileCacheReady() {}\nexport function enableNodeCompileCache() {}\n`],
  // Only ends the host when its parent is gone, which the bridge sees to.
  [/api\/node\/extensionHostProcess\.ts$/, s => { const a = "watchdog = require('@vscode/native-watchdog');"; if (!s.includes(a)) throw new Error('watchdog moved'); return s.replace(a, 'watchdog = { start() {} } as any;'); }],
  [/platform\/log\/node\/spdlogLog\.ts$/, s => { const a = "await import('@vscode/spdlog')"; if (!s.includes(a)) throw new Error('spdlog moved'); return s.replace(a, "await import('../../../codered/log.js') as any"); }],
  [/api\/node\/extHostExtensionService\.ts$/, s => {
    const a = 'const hooks = nodeModule.registerHooks({'; if (s.split(a).length !== 2) throw new Error('registerHooks moved');
    const i = s.indexOf(a), j = s.indexOf('this._store.add(toDisposable(() => hooks.deregister()));', i); if (j < 0) throw new Error('deregister moved');
    return s.slice(0, i) + `(globalThis as any).Bun.plugin({ name: 'vscode-api', setup(b: any) {
      b.onResolve({ filter: /.*/, namespace: 'vscode-for' }, (x: any) => ({ path: x.path, namespace: 'vscode-for' }));
      b.onLoad({ filter: /.*/, namespace: 'vscode-for' }, (x: any) => {
        const cut = x.path.indexOf('|'), name = x.path.slice(0, cut), from = x.path.slice(cut + 1);
        return { loader: 'object', exports: that._factories.get(name)!.load(name, URI.file(realpathSync(from)), (r: string) => originalLoad.call(node_module, r, { filename: from }, false)) };
      });
      // An ES module can't be answered when it asks, so its import is pointed at our answer as it's read.
      const roots = that._extensionRegistry.all.getAllExtensionDescriptions().filter((e: any) => e.type === 'module').map((e: any) => realpathSync(e.extensionLocation.fsPath));
      const safe = roots.map((r: string) => r.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&'));
      b.onLoad({ filter: new RegExp('\\\\.mjs$' + safe.map((r: string) => '|^' + r + '[/\\\\\\\\].*\\\\.js$').join('')) }, (x: any) => {
        const text = require('fs').readFileSync(x.path, 'utf8');
        return { loader: 'js', contents: text.replace(/(\\bfrom\\s*|\\bimport\\s*\\(?\\s*)(["'])vscode\\2/g, (_: string, head: string) => head + JSON.stringify('vscode-for:vscode|' + x.path)) };
      });
      const before = node_module._resolveFilename;
      node_module._resolveFilename = function (r: string, parent: any, ...rest: any[]) {
        const name = applyAlternatives(r);
        // createRequire in an ES module doesn't say which file it's for, so who called is looked up.
        const from = parent?.filename || (that._factories.has(name) ? roots.find((r: string) => new Error().stack!.includes(r)) : undefined);
        return that._factories.has(name) && from ? 'vscode-for:' + name + '|' + from : before.call(this, name, parent, ...rest);
      };
     ; } });\n` + s.slice(j + 'this._store.add(toDisposable(() => hooks.deregister()));'.length);
  }],
];
const names = { extensionHostProcess: join(tree, 'src/vs/workbench/api/node/extensionHostProcess.ts'), bridge: join(tree, 'src/vs/codered/bridge.ts'), market: join(tree, 'src/vs/codered/market.ts') };
const used = new Set<RegExp>();
const r = await esbuild.build({ entryPoints: names, outdir: out, bundle: true, platform: 'node', format: 'esm', target: 'esnext', legalComments: 'none', metafile: true, logLevel: 'warning', tsconfigRaw: { compilerOptions: { experimentalDecorators: true, useDefineForClassFields: false } },
  banner: { js: "import { createRequire as __codered_require } from 'node:module'; const require = __codered_require(import.meta.url);" },
  external: ['@vscode/windows-ca-certs', '@vscode/macos-ca-certs', '@vscode/spdlog', '@vscode/native-watchdog', '@vscode/windows-process-tree', 'kerberos', '@vscode/ripgrep-universal', 'electron', 'vscode'],
  plugins: [{ name: 'patch', setup(b: any) { for (const [f, g] of patches) { b.onLoad({ filter: f }, (x: any) => { used.add(f); return { loader: 'ts', contents: g(readFileSync(x.path, 'utf8')) }; }); } } }] });
if (r.errors.length || used.size !== patches.length) { throw new Error(`Only ${used.size} of ${patches.length} patches were used.`); }
for (const n of Object.keys(names)) { console.log(n, (statSync(join(out, n + '.js')).size / 1e6).toFixed(1) + ' MB'); }
// The licence of everything that went in, whole, since each asks to go along.
const packages = [...new Set(['@vscode/codicons', '@vscode/ripgrep-universal', ...(Object.keys(r.metafile.inputs).map(f => /node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(f)?.[1]).filter(Boolean) as string[])])].sort() as string[];
cpSync(join(tree, 'node_modules/@vscode/codicons/dist/codicon.ttf'), join(out, 'codicon.ttf'));
for (const t of ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-arm64', 'win32-x64']) {
  const bin = t.startsWith('win32-') ? 'rg.exe' : 'rg';
  const dst = join(out, 'rg', t, bin);
  cpSync(join(tree, 'node_modules/@vscode/ripgrep-universal/bin', t, bin), dst);
  if (!t.startsWith('win32-')) { chmodSync(dst, 0o755); }
}
const words = [`VS Code (https://github.com/microsoft/vscode)\n\n${readFileSync(join(tree, 'LICENSE.txt'), 'utf8').trim()}`];
for (const n of packages) {
  const dir = join(tree, 'node_modules', n), p = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')); const f = readdirSync(dir).filter(x => /^(licen[cs]e|notice|copying)/i.test(x)).sort();
  const text = f.length ? f.map(x => readFileSync(join(dir, x), 'utf8').trim()).join('\n\n') : /##? *licen[cs]e[\s\S]*/i.exec(readFileSync(join(dir, readdirSync(dir).find(x => /^readme/i.test(x))!), 'utf8'))?.[0].trim();
  if (!text) { throw new Error(`${n} has no licence text.`); } words.push(`${n} ${p.version} (${p.license})\n\n${text}`);
}
writeFileSync(join(out, 'LICENSES.txt'), words.join('\n\n' + '-'.repeat(78) + '\n\n') + '\n'); console.log('licences of', packages.length + 1);
