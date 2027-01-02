import { readFileSync } from 'fs';
// What the host needs that Bun lacks, changed while bundling so upstream's files stay as they are.
const patches: [RegExp, (s: string) => string][] = [
  [/base\/node\/nodeCompileCache\.ts$/, () => `export function markNodeCompileCacheReady() {}\nexport function enableNodeCompileCache() {}\n`],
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
        return that._factories.has(name) && parent?.filename ? 'vscode-for:' + name + '|' + parent.filename : before.call(this, name, parent, ...rest);
      };
     ; } });\n` + s.slice(j + 'this._store.add(toDisposable(() => hooks.deregister()));'.length);
  }],
];
const r = await Bun.build({ entrypoints: ['src-tree/src/vs/workbench/api/node/extensionHostProcess.ts','src-tree/src/vs/codered/bridge.ts'], outdir: 'out2', naming: '[name].js', target: 'bun', format: 'esm',
  external: ['@vscode/windows-ca-certs','@vscode/macos-ca-certs','@vscode/spdlog','@vscode/native-watchdog','@vscode/windows-process-tree','kerberos','@vscode/ripgrep-universal','electron'],
  plugins: [{ name: 'patch', setup(b) { for (const [f, g] of patches) b.onLoad({ filter: f }, x => ({ loader: 'ts', contents: g(readFileSync(x.path, 'utf8')) })); } }] });
for (const l of r.logs) console.log(String(l).slice(0, 300)); for (const o of r.outputs) console.log(o.path.split('/').pop(), (o.size/1e6).toFixed(1)+' MB');
