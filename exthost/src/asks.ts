/* Pick lists and input boxes that extensions ask for. CodeRed shows one at a time and decides nothing:
   an answer comes back here, and the box stays until we say it goes.

   To CodeRed: `codered/ask`, a box as it should look now; `codered/unask`, it's over.
   From it: `codered/answer`, what was done: "accept", "hide", "value", "active" or "tick". */
interface Row { key: number; label: string; detail?: string; ticked?: boolean; always?: boolean; head?: boolean }
interface Box { input: boolean; title?: string; hint?: string; note?: string; value?: string; put?: boolean; secret?: boolean; many?: boolean; busy?: boolean; rows: Row[]; at?: number; heard(what: string, keys: number[], text: string): any }
let note: (method: string, params: object) => void; let host: (name: string) => any;
export function readyAsks(n: typeof note, h: typeof host) { note = n; host = h; boxes.clear(); picks.clear(); }

const boxes = new Map<string, Box>(); const picks = new Map<number, any>();
const plain = (t: any) => String(t ?? '').replace(/\$\([\w~-]+\)\s*/g, '').replace(/\s*[\r\n]+\s*/g, ' ').trim();
const rows = (items: any[] | undefined): Row[] => (items ?? []).slice(0, 5000).map(i => i.type === 'separator' ? { key: -1, label: plain(i.label), head: true } : { key: i.handle, label: plain(i.label), detail: [i.description, i.detail].map(plain).filter(Boolean).join('  ') || undefined, ticked: !!i.picked, always: !!i.alwaysShow });
function put(id: string, b: Box) { boxes.set(id, b); const { heard, ...look } = b; note('codered/ask', { id, ...look, title: plain(b.title), hint: plain(b.hint), note: plain(b.note) }); b.put = false; }
function drop(id: string) { if (boxes.delete(id)) { note('codered/unask', { id }); } }
const ticks = (b: Box, keys: number[]) => { for (const r of b.rows) { r.ticked = keys.includes(r.key); } };

export async function answered(p: any) { await boxes.get(p.id)?.heard(p.what, p.keys ?? [], p.text ?? ''); }

export const askServes: Record<string, (...a: any[]) => any> = {
	'MainThreadQuickOpen.$show': (n, o, token) => new Promise(done => {
		const id = `show${n}`; const end = (v?: any) => { drop(id); done(v); };
		put(id, { input: false, title: o?.title, hint: o?.placeHolder ?? o?.prompt, many: !!o?.canPickMany, busy: true, rows: [], heard: (what, keys) => {
			if (what === 'accept') { if (o?.canPickMany) { end(keys); } else if (keys.length) { end(keys[0]); } }
			else if (what === 'hide') { end(); } else if (what === 'tick') { ticks(boxes.get(id)!, keys); }
			else if (what === 'active' && keys.length) { host('ExtHostQuickOpen').$onItemSelected(keys[0]); }
		} });
		token?.onCancellationRequested?.(() => end());
	}),
	'MainThreadQuickOpen.$setItems': (n, items) => { const b = boxes.get(`show${n}`); if (b) { b.rows = rows(items); b.busy = false; put(`show${n}`, b); } },
	'MainThreadQuickOpen.$setError': n => { boxes.get(`show${n}`)?.heard('hide', [], ''); },
	'MainThreadQuickOpen.$input': (o, checks, token) => new Promise(done => {
		const id = `input${++inputs}`; const end = (v?: string) => { drop(id); done(v); }; let turn = 0;
		const check = async (text: string) => { const r = checks ? await host('ExtHostQuickOpen').$validateInput(text).catch((e: any) => String(e?.message ?? e)) : undefined; return typeof r === 'string' ? { words: r, bad: !!r } : { words: r?.content ?? '', bad: r?.severity === 3 }; };
		const look = async (text: string) => { const mine = ++turn; const r = await check(text); const b = boxes.get(id); if (b && mine === turn) { const now = r.words || o?.prompt; if (b.note !== now) { b.note = now; put(id, b); } } return r; };
		put(id, { input: true, title: o?.title, hint: o?.placeHolder, note: o?.prompt, value: o?.value ?? '', put: true, secret: !!o?.password, rows: [], heard: async (what, _keys, text) => {
			if (what === 'hide') { end(); } else if (what === 'value') { await look(text); } else if (what === 'accept' && !(await look(text)).bad) { end(text); }
		} });
		if (checks && o?.value) { look(o.value); } token?.onCancellationRequested?.(() => end());
	}),
	'MainThreadQuickOpen.$createOrUpdate': p => {
		const s = { ...picks.get(p.id), ...p }; picks.set(p.id, s); const id = `box${p.id}`; const H = host('ExtHostQuickOpen'); const old = boxes.get(id);
		if (!s.visible) { if (old) { drop(id); H.$onDidHide(p.id); } return; }
		const input = s.type === 'inputBox'; const b: Box = { input, title: s.title, hint: s.placeholder, note: s.validationMessage || s.prompt, value: s.value ?? '', put: !old || 'value' in p, secret: !!s.password, many: !!s.canSelectMany, busy: !!s.busy, at: 'activeItems' in p ? p.activeItems?.[0] : undefined,
			rows: old && !('items' in p) ? old.rows : rows(s.items), heard: (what, keys, text) => {
				if (what === 'hide') { s.visible = false; picks.set(p.id, { ...picks.get(p.id), visible: false }); drop(id); H.$onDidHide(p.id); }
				else if (what === 'value') { picks.set(p.id, { ...picks.get(p.id), value: text }); H.$onDidChangeValue(p.id, text); }
				else if (what === 'active') { H.$onDidChangeActive(p.id, keys); }
				else if (what === 'tick') { ticks(boxes.get(id)!, keys); H.$onDidChangeSelection(p.id, keys); }
				else if (what === 'accept') { if (!input) { if (keys.length && !s.canSelectMany) { H.$onDidChangeActive(p.id, keys); } H.$onDidChangeSelection(p.id, keys); } H.$onDidAccept(p.id); }
			} };
		if ('selectedItems' in p && p.selectedItems) { ticks(b, p.selectedItems); }
		put(id, b);
	},
	'MainThreadQuickOpen.$dispose': n => { picks.delete(n); drop(`box${n}`); },
};
let inputs = 0;
