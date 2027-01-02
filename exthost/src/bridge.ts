import * as net from 'net'; import * as fs from 'fs'; import * as path from 'path'; import { spawn } from 'child_process';
import { PersistentProtocol } from '../base/parts/ipc/common/ipc.net.js';
import { NodeSocket } from '../base/parts/ipc/node/ipc.net.js';
import { RPCProtocol } from '../workbench/services/extensions/common/rpcProtocol.js';
import { MainContext, ExtHostContext } from '../workbench/api/common/extHost.protocol.js';
import { MessageType, createMessageOfType, isMessageOfType } from '../workbench/services/extensions/common/extensionHostProtocol.js';
import { ExtensionIdentifier } from '../platform/extensions/common/extensions.js';
import { URI } from '../base/common/uri.js';
import { CancellationToken } from '../base/common/cancellation.js';
const [host, ws, home, ...dirs] = process.argv.slice(2); const t0 = performance.now(); const T = () => Math.round(performance.now() - t0) + 'ms';
const exts = dirs.map(d => { const p = JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')); const id = new ExtensionIdentifier(p.publisher + '.' + p.name);
  return { ...p, id: id.value, identifier: id, isBuiltin: false, isUserBuiltin: false, isUnderDevelopment: false, extensionLocation: URI.file(d), targetPlatform: 'undefined', preRelease: false }; });
const ev: any = {}; for (const e of exts) ev[e.id.toLowerCase()] = [...(e.activationEvents ?? []), ...(e.contributes?.commands ?? []).map((c: any) => 'onCommand:' + c.command)];
const empty = () => ({ contents: {}, keys: [], overrides: [] });
const conf: any = { defaults: { contents: { editor: { tabSize: 4 } }, keys: ['editor.tabSize'], overrides: [] }, policy: empty(), application: empty(), userLocal: empty(), userRemote: empty(), workspace: empty(), folders: [], configurationScopes: [] };
for (const e of exts) for (const c of [e.contributes?.configuration ?? []].flat()) for (const [k, v] of Object.entries<any>(c.properties ?? {})) { let o = conf.defaults.contents; const ks = k.split('.'); ks.slice(0, -1).forEach(s => o = o[s] ??= {}); o[ks.at(-1)!] = v.default; conf.defaults.keys.push(k); }
const sock = path.join(home, 'h.sock'); const counts: Record<string, number> = {}; const formatters: any[] = [];
const server = net.createServer(s => {
  const p = new PersistentProtocol({ socket: new NodeSocket(s, 'codered') });
  const sub = p.onMessage(m => {
    if (isMessageOfType(m, MessageType.Ready)) { console.log('ready', T()); p.send((createMessageOfType(MessageType.Ready).constructor as any).fromString(JSON.stringify({
      version: '1.152.0', quality: 'stable', parentPid: 0, environment: { isExtensionDevelopmentDebug: false, appName: 'CodeRed', appHost: 'desktop', appRoot: URI.file(home), appLanguage: 'en', isExtensionTelemetryLoggingOnly: false, appUriScheme: 'codered', globalStorageHome: URI.file(home + '/g'), workspaceStorageHome: URI.file(home + '/w') },
      workspace: { id: 'w1', name: 'ws' }, extensions: { versionId: 1, allExtensions: exts, activationEvents: ev, myExtensions: exts.map(e => e.identifier) },
      telemetryInfo: { sessionId: '', machineId: '', sqmId: '', devDeviceId: '', firstSessionDate: '' }, logLevel: 3, loggers: [], logsLocation: URI.file(home + '/logs'), autoStart: false, remote: { isRemote: false, authority: undefined, connectionData: null }, consoleForward: { includeStack: false, logNative: false }, uiKind: 1 }))); }
    else if (isMessageOfType(m, MessageType.Initialized)) { sub.dispose(); run(p).catch(e => { console.log('FAILED', e); process.exit(1); }); }
  });
});
async function run(p: any) {
  console.log('initialized', T()); const rpc = new RPCProtocol(p);
  for (const [name, id] of Object.entries<any>(MainContext)) rpc.set(id, new Proxy({}, { get: (_t, m: string) => typeof m !== 'string' || m === 'then' ? undefined : (...a: any[]) => {
    const k = name + '.' + m; counts[k] = (counts[k] ?? 0) + 1;
    if (/showMessage/.test(k)) console.log('  message:', a[1]); if (/onExtensionActivationError|onUnexpectedError/.test(k)) console.log('  ERROR', JSON.stringify(a).slice(0, 400));
    if (/registerDocumentFormattingSupport/.test(k)) formatters.push(a); if (/onDidActivateExtension$/.test(k)) console.log('  activated', a[0].value, T());
    if (/getInitialState/.test(k)) return { isFocused: true, isActive: true }; if (/LanguageModelTools.\$getTools/.test(k)) return []; if (/initializeExtensionStorage/.test(k)) return undefined; if (/tryOpenDocument/.test(k)) return a[0]; } }) as any);
  const x = (n: string): any => rpc.getProxy((ExtHostContext as any)[n]); const uri = URI.file(path.join(ws, 'a.js'));
  x('ExtHostConfiguration').$initializeConfiguration(conf);
  x('ExtHostWorkspace').$initializeWorkspace({ id: 'w1', name: 'ws', folders: [{ uri: URI.file(ws), name: 'ws', index: 0 }] }, 'editor', true);
  await x('ExtHostExtensionService').$startExtensionHost({ versionId: 1, toRemove: [], toAdd: [], addActivationEvents: {}, myToRemove: [], myToAdd: [] }); console.log('started', T());
  x('ExtHostDocumentsAndEditors').$acceptDocumentsAndEditorsDelta({ addedDocuments: [{ uri, versionId: 1, lines: fs.readFileSync(uri.fsPath, 'utf8').split('\n'), EOL: '\n', languageId: 'javascript', isDirty: false, encoding: 'utf8' }] });
  await x('ExtHostExtensionService').$activateByEvent('onLanguage:javascript', 0); await x('ExtHostExtensionService').$activateByEvent('onStartupFinished', 0);
  if (exts.some(e => e.name === 'hello')) console.log('command answered:', await x('ExtHostCommands').$executeContributedCommand('hello.say', 'CodeRed'));
  for (let i = 0; i < 50 && !formatters.length; i++) await new Promise(r => setTimeout(r, 100));
  for (const f of formatters.slice(0, 1)) { const s = performance.now(); console.log('format via', f[2].value, JSON.stringify(await x('ExtHostLanguageFeatures').$provideDocumentFormattingEdits(f[0], uri, { tabSize: 2, insertSpaces: true }, CancellationToken.None)), Math.round(performance.now() - s) + 'ms'); }
  console.log('host asked for:', Object.entries(counts).map(([k, n]) => k.replace('MainThread', '') + '×' + n).join(' ')); 
  const rss = Bun.spawnSync(['/bin/ps', '-o', 'rss=', '-p', String(child.pid)]).stdout.toString().trim(); console.log('host memory', Math.round(+rss / 1024) + ' MB'); p.send(createMessageOfType(MessageType.Terminate)); setTimeout(() => process.exit(0), 500);
}
declare const Bun: any; let child: any;
server.listen(sock, () => { child = spawn(process.execPath, ['--no-install', host], { env: { PATH: process.env.PATH, HOME: home, VSCODE_EXTHOST_IPC_HOOK: sock, VSCODE_HANDLES_UNCAUGHT_ERRORS: 'true' }, stdio: ['ignore', 'inherit', 'inherit'] }); child.on('exit', (c: any) => console.log('host exit', c)); });
setTimeout(() => { console.log('TIMEOUT', JSON.stringify(counts)); child?.kill(); process.exit(2); }, 25000);
