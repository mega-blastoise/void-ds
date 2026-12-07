// A minimal Chrome DevTools Protocol client (no puppeteer: the preview needs
// a dozen commands). Transport per runtime: see USE_WEBSOCKET.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Readable, Writable } from 'node:stream';

/** Where Chrome usually lives. $VOID_DS_CHROME (or $CHROME_PATH) wins. */
const CANDIDATES: Record<string, string[]> = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  ],
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'],
  win32: [
    `${process.env['PROGRAMFILES'] ?? 'C:\\Program Files'}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)'] ?? 'C:\\Program Files (x86)'}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)'] ?? 'C:\\Program Files (x86)'}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ],
};

export function findChrome(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const explicit = env['VOID_DS_CHROME'] ?? env['CHROME_PATH'];
  if (explicit) return existsSync(explicit) ? explicit : undefined;
  return (CANDIDATES[process.platform] ?? []).find((p) => existsSync(p));
}

type Pending = { resolve: (v: any) => void; reject: (e: Error) => void; method: string };
type Listener = (params: any, sessionId?: string) => void;

/** How CDP messages move: one JSON message per send, one per receive. */
interface Transport { send(message: string): void; close(): void }

const FLAGS = [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking',
  '--disable-sync', '--disable-component-update', '--disable-default-apps', '--mute-audio', '--hide-scrollbars',
  '--force-color-profile=srgb', '--font-render-hinting=none',
];

/**
 * Node: --remote-debugging-pipe (NUL-delimited JSON on fds 3 and 4; no
 * WebSocket needed, so it works on Node 20). Bun: --remote-debugging-port=0
 * and its built-in WebSocket, with every stdio ignored. Bun finalizes a closed
 * child's extra pipe sockets late and closes their fd numbers again, by which
 * time a newer Chrome may own them; that silently cuts the newer browser off.
 */
const USE_WEBSOCKET = typeof (globalThis as { Bun?: unknown }).Bun !== 'undefined' && typeof WebSocket !== 'undefined';

export class Browser {
  #id = 0;
  readonly #pending = new Map<number, Pending>();
  readonly #listeners = new Map<string, Set<Listener>>();
  #closed = false;
  #transport!: Transport;
  /** Chrome's last stderr lines (pipe mode), for the error when it dies. */
  stderr = '';

  private constructor(readonly process: ChildProcess, readonly profile: string) {
    process.stderr?.on('data', (d: Buffer) => { this.stderr = (this.stderr + d.toString()).slice(-2000); });
    process.on('exit', (code, signal) => this.#fail(new Error(`Chrome exited (${signal ?? code})${this.stderr.trim() ? `: ${this.stderr.trim().split('\n').filter((l) => !l.includes('cv_display_link')).slice(-3).join(' | ')}` : ''}`)));
  }

  /** Launch headless Chrome with a throwaway profile. */
  static async launch(executable: string, timeoutMs = 15_000): Promise<Browser> {
    const profile = mkdtempSync(join(tmpdir(), 'void-preview-'));
    if (USE_WEBSOCKET) {
      const child = spawn(executable, [...FLAGS, '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
      const browser = new Browser(child, profile);
      const url = await withTimeout(devToolsUrl(profile, child), timeoutMs, 'Chrome did not open a debugging port');
      const ws = new WebSocket(url);
      await withTimeout(new Promise<void>((resolve, reject) => { ws.onopen = () => resolve(); ws.onerror = () => reject(new Error('could not connect to Chrome')); }), timeoutMs, 'Chrome did not accept the debugging connection');
      ws.onmessage = (e) => browser.#receive(String(e.data));
      ws.onclose = () => browser.#fail(new Error('Chrome closed the debugging connection'));
      browser.#transport = { send: (m) => ws.send(m), close: () => ws.close() };
      return browser;
    }
    const child = spawn(executable, [...FLAGS, '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
    const browser = new Browser(child, profile);
    const out = child.stdio[3] as Writable, inp = child.stdio[4] as Readable;
    let buffer = '';
    inp.setEncoding('utf8');
    inp.on('data', (chunk: string) => {
      buffer += chunk;
      let i;
      while ((i = buffer.indexOf('\0')) >= 0) {
        const raw = buffer.slice(0, i);
        buffer = buffer.slice(i + 1);
        browser.#receive(raw);
      }
    });
    browser.#transport = { send: (m) => out.write(m + '\0'), close: () => { out.destroy(); inp.destroy(); } };
    await withTimeout(browser.send('Browser.getVersion'), timeoutMs, 'Chrome did not answer on the debugging pipe');
    return browser;
  }

  #receive(raw: string) {
    let msg: { id?: number; result?: unknown; error?: { message: string }; method?: string; params?: unknown; sessionId?: string };
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.id !== undefined) {
      const p = this.#pending.get(msg.id);
      if (!p) return;
      this.#pending.delete(msg.id);
      if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}`));
      else p.resolve(msg.result);
    } else if (msg.method) {
      for (const l of this.#listeners.get(msg.method) ?? []) l(msg.params, msg.sessionId);
    }
  }

  #fail(e: Error) {
    this.#closed = true;
    for (const p of this.#pending.values()) p.reject(e);
    this.#pending.clear();
  }

  send<T = any>(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<T> {
    if (this.#closed) return Promise.reject(new Error('Chrome is closed'));
    const id = ++this.#id;
    return new Promise<T>((resolve, reject) => {
      this.#pending.set(id, { resolve, reject, method });
      if (process.env['VOID_DS_PREVIEW_DEBUG']) console.error(`[cdp ${this.process.pid}] → ${method}`);
      this.#transport.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  on(method: string, listener: Listener): () => void {
    const set = this.#listeners.get(method) ?? new Set();
    set.add(listener);
    this.#listeners.set(method, set);
    return () => set.delete(listener);
  }

  /** Resolve on the next `method` event for `sessionId`. */
  once(method: string, sessionId: string, timeoutMs: number): Promise<any> {
    return withTimeout(new Promise((resolve) => {
      const off = this.on(method, (params, sid) => { if (sid === sessionId) { off(); resolve(params); } });
    }), timeoutMs, `timed out waiting for ${method}`);
  }

  /** A new tab, attached with a flat session. */
  async newPage(): Promise<Page> {
    const { targetId } = await this.send<{ targetId: string }>('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.send<{ sessionId: string }>('Target.attachToTarget', { targetId, flatten: true });
    return new Page(this, sessionId);
  }

  /** Close Chrome and wait for it to exit. */
  async close(): Promise<void> {
    const exited = this.process.exitCode !== null || this.process.signalCode !== null
      ? Promise.resolve()
      : new Promise<void>((resolve) => this.process.once('exit', () => resolve()));
    if (!this.#closed) {
      try { await withTimeout(this.send('Browser.close'), 3000, 'close'); } catch { /* kill below */ }
    }
    this.#closed = true;
    try { await withTimeout(exited, 3000, 'exit'); } catch {
      this.process.kill('SIGKILL');
      await withTimeout(exited, 3000, 'exit').catch(() => {});
    }
    this.#transport?.close();
    try { rmSync(this.profile, { recursive: true, force: true }); } catch { /* best effort */ }
  }
}

export class Page {
  constructor(readonly browser: Browser, readonly sessionId: string) {}
  send<T = any>(method: string, params: Record<string, unknown> = {}): Promise<T> { return this.browser.send<T>(method, params, this.sessionId); }
  on(method: string, listener: (params: any) => void): () => void {
    return this.browser.on(method, (p, sid) => { if (sid === this.sessionId) listener(p); });
  }
  once(method: string, timeoutMs: number) { return this.browser.once(method, this.sessionId, timeoutMs); }

  /** Evaluate an expression (awaiting promises) and return its JSON value. */
  async evaluate<T = unknown>(expression: string): Promise<T> {
    const r = await this.send<{ result: { value?: T }; exceptionDetails?: { text: string; exception?: { description?: string } } }>('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value as T;
  }
}

/** Chrome writes `<port>\n<path>` to DevToolsActivePort in the profile once it listens. */
async function devToolsUrl(profile: string, child: ChildProcess): Promise<string> {
  const file = join(profile, 'DevToolsActivePort');
  for (;;) {
    if (child.exitCode !== null) throw new Error(`Chrome exited (${child.exitCode}) before opening a debugging port`);
    if (existsSync(file)) {
      const [port, path] = readFileSync(file, 'utf8').trim().split('\n');
      if (port && path) return `ws://127.0.0.1:${port}${path}`;
    }
    await new Promise((r) => setTimeout(r, 25));
  }
}

export function withTimeout<T>(p: Promise<T>, ms: number, message: string): Promise<T> {
  let t: ReturnType<typeof setTimeout>;
  return Promise.race([p, new Promise<T>((_, reject) => { t = setTimeout(() => reject(new Error(message)), ms); })]).finally(() => clearTimeout(t));
}
