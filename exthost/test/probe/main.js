// What the bridge's test asks of an extension: a little of everything.
const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path'); const v = require('vscode');
exports.activate = c => {
	const on = { language: 'javascript', scheme: 'file' }; const wrong = v.languages.createDiagnosticCollection('probe');
	const look = d => { const out = []; for (let i = 0; i < d.lineCount; i++) { const at = d.lineAt(i).text.indexOf('bad'); if (at >= 0) { const x = new v.Diagnostic(new v.Range(i, at, i, at + 3), 'This is bad', v.DiagnosticSeverity.Warning); x.source = 'probe'; out.push(x); } } wrong.set(d.uri, out); };
	v.workspace.textDocuments.forEach(look);
	c.subscriptions.push(wrong, v.workspace.onDidOpenTextDocument(look), v.workspace.onDidChangeTextDocument(e => look(e.document)),
		v.languages.registerHoverProvider(on, { provideHover: (d, p) => new v.Hover('**' + d.getText(d.getWordRangeAtPosition(p)) + '**') }),
		v.languages.registerCompletionItemProvider(on, { provideCompletionItems: () => { const i = new v.CompletionItem('probeWord', v.CompletionItemKind.Function); i.insertText = new v.SnippetString('probeWord($1)'); return [i]; }, resolveCompletionItem: i => { i.documentation = 'told later'; return i; } }, '.'),
		v.languages.registerCodeActionsProvider(on, { provideCodeActions: (d, r) => { const a = new v.CodeAction('Make it good', v.CodeActionKind.QuickFix); a.edit = new v.WorkspaceEdit(); a.edit.replace(d.uri, new v.Range(r.start, r.start.translate(0, 3)), 'good'); return [a]; } }),
		v.languages.registerDefinitionProvider(on, { provideDefinition: d => new v.Location(d.uri, new v.Position(1, 2)) }),
		v.commands.registerCommand('probe.text', async () => { const d = v.workspace.textDocuments.find(d => d.fileName.endsWith('a.js')); await v.workspace.fs.writeFile(v.Uri.joinPath(v.workspace.workspaceFolders[0].uri, 'seen.txt'), Buffer.from(d.getText())); }),
		v.commands.registerCommand('probe.edit', async () => { const e = new v.WorkspaceEdit(); e.insert(v.workspace.textDocuments[0].uri, new v.Position(0, 0), v.workspace.getConfiguration('probe').get('word')); v.window.showInformationMessage('applied ' + await v.workspace.applyEdit(e)); }),
		// An argument that can't be sent as JSON: it has to come back as it was.
		v.languages.registerCodeActionsProvider(on, { provideCodeActions: () => [{ title: 'Run it', kind: v.CodeActionKind.QuickFix, command: { title: 'Run it', command: 'probe.given', arguments: [{ say: () => 'kept' }] } }] }),
		v.commands.registerCommand('probe.given', x => { v.window.showInformationMessage('argument ' + x.say()); }),
		v.commands.registerCommand('probe.ask', async () => { await c.globalState.update('n', (c.globalState.get('n') ?? 0) + 1); v.window.showInformationMessage('chose ' + await v.window.showWarningMessage('Sure?', 'Yes', 'No') + ' ' + c.globalState.get('n')); }));
	// Drawn in the text: a ground and words after it, in a colour of our own, and where the cursor is.
	const loud = v.window.createTextEditorDecorationType({ backgroundColor: 'rgba(255, 0, 0, 0.5)', isWholeLine: true, overviewRulerColor: new v.ThemeColor('probe.loud'), gutterIconPath: v.Uri.parse('data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#f00"/></svg>')), gutterIconSize: '80%', after: { color: new v.ThemeColor('probe.loud'), margin: '0 0 0 2ch', textDecoration: 'none; padding: 0 1ch; border-radius: 3px' }, light: { backgroundColor: '#00ff00' } });
	const boxed = v.window.createTextEditorDecorationType({ border: '1px solid red', textDecoration: 'underline wavy #0000ff', gutterIconPath: c.asAbsolutePath('dot.svg') });
	const draw = () => { const e = v.window.activeTextEditor; if (!e || e.document.languageId !== 'javascript') { return; } const out = []; for (let i = 0; i < e.document.lineCount; i++) { const at = e.document.lineAt(i).text.indexOf('bad'); if (at >= 0) { out.push({ range: new v.Range(i, at, i, at + 3), hoverMessage: 'drawn here', renderOptions: { after: { contentText: 'so bad ' + e.selection.active.line } } }); } } e.setDecorations(loud, out); e.setDecorations(boxed, [new v.Range(0, 0, 0, 5)]); };
	draw(); c.subscriptions.push(v.window.onDidChangeActiveTextEditor(draw), v.window.onDidChangeTextEditorSelection(draw), v.workspace.onDidChangeTextDocument(draw), v.commands.registerCommand('probe.plain', () => { loud.dispose(); }));
	// A panel: a tree that changes, a row that opens a file, and one whose children fail.
	let fruit = ['apple', 'pear']; const turned = new v.EventEmitter(); const T = v.TreeItemCollapsibleState;
	const give = { onDidChangeTreeData: turned.event, getChildren: e => !e ? ['Fruit', 'Shut', 'Broken', 'file'] : e === 'Fruit' ? fruit : e === 'Shut' ? ['late'] : Promise.reject(new Error('no children')),
		getTreeItem: e => { const i = new v.TreeItem(e, e === 'Fruit' ? T.Expanded : e === 'Shut' || e === 'Broken' ? T.Collapsed : T.None); if (fruit.includes(e)) { i.contextValue = 'leaf'; i.iconPath = new v.ThemeIcon('circle-filled', new v.ThemeColor('charts.green')); i.description = e.length + ' letters'; i.tooltip = new v.MarkdownString('**' + e + '**'); }
			if (e === 'file') { i.resourceUri = v.Uri.joinPath(v.workspace.workspaceFolders[0].uri, 'a.js'); i.label = undefined; i.command = { command: 'vscode.open', title: 'Open', arguments: [i.resourceUri, { selection: new v.Range(1, 2, 1, 2) }] }; } if (e === 'late') { i.checkboxState = 0; i.iconPath = { light: v.Uri.file(c.asAbsolutePath('dot.svg')), dark: v.Uri.file(c.asAbsolutePath('dot.svg')) }; } return i; }, getParent: e => fruit.includes(e) ? 'Fruit' : e === 'late' ? 'Shut' : undefined };
	const tree = v.window.createTreeView('probe.tree', { treeDataProvider: give, showCollapseAll: true }); tree.badge = { value: 3, tooltip: 'three' };
	c.subscriptions.push(tree, tree.onDidChangeCheckboxState(e => v.window.showInformationMessage('checked ' + e.items[0][0] + ' ' + e.items[0][1])), v.window.registerTreeDataProvider('probe.empty', { getChildren: () => [], getTreeItem: e => e }), v.window.registerTreeDataProvider('probe.side', { getChildren: () => ['one'], getTreeItem: e => new v.TreeItem(e) }),
		v.commands.registerCommand('probe.refresh', () => { fruit = [...fruit, 'fig']; tree.message = 'Three now'; turned.fire('Fruit'); }), v.commands.registerCommand('probe.drop', e => { fruit = fruit.filter(x => x !== e); turned.fire(); }), v.commands.registerCommand('probe.show', () => tree.reveal('late', { select: true })));
	v.commands.executeCommand('setContext', 'probe.ready', true);
	// Asked for in each of the ways there are.
	const said = x => v.window.showInformationMessage('got ' + JSON.stringify(x)); const reg = (id, f) => c.subscriptions.push(v.commands.registerCommand(id, f));
	reg('probe.pick', async () => said(await v.window.showQuickPick([{ label: '$(star) one', description: 'first' }, { label: 'More', kind: v.QuickPickItemKind.Separator }, { label: 'two', n: 2 }], { placeHolder: 'Which?', title: 'Pick' })));
	reg('probe.many', async () => said(await v.window.showQuickPick(['a', 'b', 'c'], { canPickMany: true })));
	reg('probe.type', async () => said(await v.window.showInputBox({ prompt: 'A name', value: 'x', validateInput: t => t.length < 3 ? 'Too short' : undefined })));
	reg('probe.own', () => { const q = v.window.createQuickPick(); q.items = [{ label: 'red' }]; q.onDidChangeValue(t => { q.items = [{ label: 'red' }, { label: 'typed ' + t, alwaysShow: true }]; }); q.onDidAccept(() => { said(q.selectedItems.map(i => i.label)); q.hide(); }); q.onDidHide(() => { said('hidden'); q.dispose(); }); q.show(); });
	const s = v.window.createStatusBarItem(); s.text = '$(check) probe'; s.tooltip = 'Probe **status**'; s.command = 'probe.ask'; s.show();
	const sr = v.window.createStatusBarItem(v.StatusBarAlignment.Right, 200); sr.text = 'warn'; sr.backgroundColor = new v.ThemeColor('statusBarItem.warningBackground'); sr.command = { title: 'Run', command: 'probe.given', arguments: [{ say: () => 'fromStatus' }] }; sr.show();
	reg('probe.statusHide', () => sr.hide());
	reg('probe.rg', async () => {
		const bin = process.platform === 'win32' ? 'rg.exe' : 'rg';
		const root = v.env.appRoot;
		const paths = [
			path.join(root, 'node_modules/@vscode/ripgrep/bin', bin),
			path.join(root, 'node_modules.asar.unpacked/@vscode/ripgrep/bin', bin),
			path.join(root, 'node_modules/vscode-ripgrep/bin', bin),
			path.join(root, 'node_modules.asar.unpacked/vscode-ripgrep/bin', bin),
			path.join(root, 'node_modules/@vscode/ripgrep-universal/bin', `${process.platform}-${process.arch}`, bin),
			path.join(root, 'node_modules.asar.unpacked/@vscode/ripgrep-universal/bin', `${process.platform}-${process.arch}`, bin),
		];
		const allExist = paths.every(p => fs.existsSync(p));
		const modPaths = [
			require('@vscode/ripgrep').rgPath,
			require('vscode-ripgrep').rgPath,
			require('@vscode/ripgrep-universal').rgPath,
			require(path.join(root, 'node_modules/@vscode/ripgrep')).rgPath,
			require(path.join(root, 'node_modules.asar.unpacked/@vscode/ripgrep')).rgPath,
			require(path.join(root, 'node_modules/vscode-ripgrep')).rgPath,
			require(path.join(root, 'node_modules/@vscode/ripgrep-universal')).rgPath,
			require.resolve(path.join(root, 'node_modules/@vscode/ripgrep/bin', bin)),
			(await import('@vscode/ripgrep')).rgPath,
		];
		const modsExist = modPaths.every(p => fs.existsSync(p));
		const wsRoot = v.workspace.workspaceFolders[0].uri.fsPath;
		const match = execFileSync(paths[0], ['--no-config', '-n', 'bad', wsRoot], { encoding: 'utf8' }).trim();
		v.window.showInformationMessage(`rg ${allExist} ${modsExist} ${match.includes('a.js:') && match.includes('bad(a)')}`);
	});
	// Webviews: panel + WebviewViewProvider + postMessage + asWebviewUri + localResourceRoots + state + serializer.
	let panel;
	const panelHtml = (w, label, stateVal) => {
		const good = w.asWebviewUri(v.Uri.file(c.asAbsolutePath('dot.svg')));
		const outside = w.asWebviewUri(v.Uri.file(path.join(path.dirname(c.extensionPath), '..', 'outside-secret.svg')));
		return `<!DOCTYPE html><html><head><title>${label}</title></head><body>
			<h1 id="top">${label}</h1>
			<p id="out">${stateVal ?? 'init'}</p>
			<img id="goodImg" src="${good}" alt="dot" width="24" height="24" />
			<img id="badImg" src="${outside}" alt="blocked" />
			<img id="remoteImg" src="https://example.com/pic.png" alt="remote" />
			<a href="command:probe.ask">AllowedCmd</a> <a href="command:probe.text">BlockedCmd</a>
			<input id="txt" type="text" value="hi" placeholder="name" />
			<button id="btn" type="button">Send</button>
			<script>
				const vscode = acquireVsCodeApi();
				vscode.setState({ count: 1 });
				document.getElementById('btn').addEventListener('click', () => {
					const val = document.getElementById('txt').value;
					vscode.postMessage({ from: 'panel', val, state: vscode.getState() });
				});
				window.addEventListener('message', e => {
					document.getElementById('out').textContent = 'got:' + JSON.stringify(e.data);
					vscode.postMessage({ echo: e.data });
				});
			</script>
		</body></html>`;
	};
	reg('probe.webview', () => {
		panel = v.window.createWebviewPanel('probe.panel', 'Probe Panel', v.ViewColumn.One, { enableScripts: true, enableCommandUris: ['probe.ask'], localResourceRoots: [c.extensionUri] });
		panel.iconPath = v.Uri.file(c.asAbsolutePath('dot.svg'));
		panel.webview.onDidReceiveMessage(m => v.window.showInformationMessage('wvmsg ' + JSON.stringify(m)));
		panel.onDidChangeViewState(e => v.window.showInformationMessage(`wvstate ${e.webviewPanel.active} ${e.webviewPanel.visible} ${e.webviewPanel.viewColumn}`));
		panel.onDidDispose(() => v.window.showInformationMessage('wvdisposed'));
		panel.webview.html = panelHtml(panel.webview, 'Hello Webview');
	});
	reg('probe.webviewPost', () => panel?.webview.postMessage({ ping: 42 }));
	reg('probe.webviewTitle', () => { if (panel) { panel.title = 'Renamed Panel'; panel.reveal(v.ViewColumn.Two, true); } });
	reg('probe.webviewEmptyRoots', () => {
		const p2 = v.window.createWebviewPanel('probe.emptyRoots', 'Empty Roots', v.ViewColumn.One, { enableScripts: false, localResourceRoots: [] });
		const dotUri = p2.webview.asWebviewUri(v.Uri.file(c.asAbsolutePath('dot.svg')));
		p2.webview.html = `<img src="${dotUri}" alt="none" />`;
	});
	c.subscriptions.push(v.window.registerWebviewPanelSerializer('probe.panel', {
		async deserializeWebviewPanel(p, state) {
			panel = p;
			p.webview.onDidReceiveMessage(m => v.window.showInformationMessage('wvmsg ' + JSON.stringify(m)));
			p.webview.html = panelHtml(p.webview, 'Revived', state ? JSON.stringify(state) : 'none');
		},
	}));
	c.subscriptions.push(v.window.registerWebviewViewProvider('probe.page', {
		resolveWebviewView(wv) {
			wv.title = 'Web Page';
			wv.description = 'live';
			wv.badge = { value: 2, tooltip: 'two' };
			wv.webview.options = { enableScripts: true };
			wv.webview.onDidReceiveMessage(m => v.window.showInformationMessage('wvview ' + JSON.stringify(m)));
			wv.webview.html = `<div><p>Sidebar webview</p><button id="vbtn">Ping</button></div><script>const vscode = acquireVsCodeApi(); document.getElementById('vbtn').addEventListener('click', () => vscode.postMessage({ view: true }));</script>`;
		},
	}));
};
