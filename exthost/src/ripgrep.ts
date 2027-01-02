import * as fs from 'fs';
import * as path from 'path';

const RG_NAME = process.platform === 'win32' ? 'rg.exe' : 'rg';
const TARGET = `${process.platform}-${process.arch}`;
const EXTRA_BINS = process.platform === 'win32' ? [] : ['/opt/homebrew/bin', '/usr/local/bin', '/usr/bin'];
const PACKAGES = ['@vscode/ripgrep', 'vscode-ripgrep', '@vscode/ripgrep-universal'] as const;
const MODULE_DIRS = ['node_modules', 'node_modules.asar.unpacked'] as const;

function isExecutable(file: string): boolean {
	try {
		if (!fs.statSync(file).isFile()) { return false; }
		if (process.platform !== 'win32') { fs.accessSync(file, fs.constants.X_OK); }
		return true;
	} catch { return false; }
}

/** Finds the bundled ripgrep beside `hostFile`, or falls back to a system `rg` on PATH. */
export function findRipgrep(hostFile: string): string | undefined {
	const bundled = path.join(path.dirname(hostFile), 'rg', TARGET, RG_NAME);
	if (fs.existsSync(bundled)) {
		if (!isExecutable(bundled) && process.platform !== 'win32') {
			try { fs.chmodSync(bundled, 0o755); } catch { }
		}
		if (isExecutable(bundled)) { return bundled; }
	}
	const pathEnv = Object.entries(process.env).find(([k]) => k.toUpperCase() === 'PATH')?.[1] ?? '';
	for (const raw of [...pathEnv.split(path.delimiter), ...EXTRA_BINS]) {
		const dir = raw.replace(/^"|"$/g, '');
		if (!dir) { continue; }
		const candidate = path.join(dir, RG_NAME);
		if (isExecutable(candidate)) { return candidate; }
	}
	return undefined;
}

function writeTextAtomically(file: string, text: string) {
	try { if (fs.readFileSync(file, 'utf8') === text) { return; } } catch { }
	fs.mkdirSync(path.dirname(file), { recursive: true });
	const tmp = `${file}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, text);
	fs.renameSync(tmp, file);
}

function sameFile(a: string, b: string): boolean {
	try {
		const sa = fs.statSync(a), sb = fs.statSync(b);
		if (sa.ino && sb.ino && sa.dev === sb.dev && sa.ino === sb.ino) { return true; }
		return sa.size === sb.size && Math.floor(sa.mtimeMs) === Math.floor(sb.mtimeMs);
	} catch { return false; }
}

function placeBinary(src: string, dest: string) {
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	if (process.platform !== 'win32') {
		try { if (fs.readlinkSync(dest) === src && isExecutable(dest)) { return; } } catch { }
		const tmp = `${dest}.${process.pid}.tmp`;
		try { fs.rmSync(tmp, { force: true }); } catch { }
		fs.symlinkSync(src, tmp);
		fs.renameSync(tmp, dest);
		return;
	}
	if (sameFile(src, dest)) { return; }
	const tmp = `${dest}.${process.pid}.tmp`;
	try { fs.rmSync(tmp, { force: true }); } catch { }
	try { fs.linkSync(src, tmp); } catch { fs.copyFileSync(src, tmp); }
	fs.renameSync(tmp, dest);
}

const SINGLE_INDEX = `const path = require('path');\nexports.rgPath = path.join(__dirname, 'bin', process.platform === 'win32' ? 'rg.exe' : 'rg');\n`;
const UNIVERSAL_INDEX = `const path = require('path');\nfunction binPathFor(opts) { return path.join(__dirname, 'bin', opts.os + '-' + opts.arch, opts.os === 'win32' ? 'rg.exe' : 'rg'); }\nexports.binPathFor = binPathFor;\nexports.rgPath = binPathFor({ os: process.platform, arch: process.env.npm_config_arch || process.arch });\n`;

/** Exposes `rgBinary` under `appRoot` at the module and binary paths VS Code extensions look for. */
export function prepareAppRoot(root: string, rgBinary: string | undefined) {
	if (!rgBinary) {
		for (const modules of MODULE_DIRS) {
			for (const pkg of PACKAGES) {
				try { fs.rmSync(path.join(root, modules, pkg), { recursive: true, force: true }); } catch { }
			}
		}
		return;
	}
	for (const modules of MODULE_DIRS) {
		for (const pkg of PACKAGES) {
			const dir = path.join(root, modules, pkg);
			writeTextAtomically(path.join(dir, 'package.json'), JSON.stringify({ name: pkg, version: '1.18.0', main: './index.js' }) + '\n');
			writeTextAtomically(path.join(dir, 'index.js'), pkg === '@vscode/ripgrep-universal' ? UNIVERSAL_INDEX : SINGLE_INDEX);
			placeBinary(rgBinary, path.join(dir, 'bin', RG_NAME));
			if (pkg === '@vscode/ripgrep-universal') {
				placeBinary(rgBinary, path.join(dir, 'bin', TARGET, RG_NAME));
			}
		}
	}
}
