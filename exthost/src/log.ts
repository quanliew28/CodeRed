import { appendFile, mkdirSync } from 'fs'; import { dirname } from 'path';
class Logger {
  private level = 2; private held = ''; private due = false;
  constructor(private file: string) { try { mkdirSync(dirname(file), { recursive: true }); } catch { } }
  private put(n: number, t: string) { if (n < this.level) { return; } this.held += `${new Date().toISOString()} ${t}\n`; if (!this.due) { this.due = true; setTimeout(() => this.flush(), 200); } }
  trace(t: string) { this.put(0, t); } debug(t: string) { this.put(1, t); } info(t: string) { this.put(2, t); } warn(t: string) { this.put(3, t); } error(t: string) { this.put(4, t); } critical(t: string) { this.put(5, t); }
  setLevel(n: number) { this.level = n; } setPattern() { } clearFormatters() { } drop() { this.flush(); }
  flush() { this.due = false; const t = this.held; this.held = ''; if (t) { appendFile(this.file, t, () => { }); } }
}
export function setFlushOn() { } export function setLevel() { }
export async function createAsyncRotatingLogger(_n: string, file: string) { return new Logger(file); } export async function createRotatingLogger(_n: string, file: string) { return new Logger(file); }
