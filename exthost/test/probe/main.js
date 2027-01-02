// What the bridge's test asks of an extension: a little of everything.
const v = require('vscode');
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
	const s = v.window.createStatusBarItem(); s.text = '$(check) probe'; s.command = 'probe.ask'; s.show();
};
