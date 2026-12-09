// void_preview (SPEC-AGENTIC §6.1, §7.1): render code with the real packages
// in headless Chrome, then report axe (WCAG A/AA, contrast included), the sys
// colour roles in use, colours no token explains, and a screenshot, for the
// requested brand × mode and the comparison themes.
//
// The page is served from a loopback-only server; every request to any other
// origin is failed by the browser (Fetch domain), so previewed code can't
// reach the network. Chrome is found on the machine ($VOID_DS_CHROME
// overrides); nothing is downloaded.
import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'oxc-transform';
import { analyzeInPage, axeInPage, type ThemeFinding } from './analyze';
import { Browser, findChrome, withTimeout } from './cdp';
import { BRANDS, DATA, DEFAULT_BRAND } from '../data';

export { findChrome } from './cdp';

/** Sys colour role names (`text-muted`, `surface-0`, …): what renderPage maps computed colours back to. */
export const SYS_COLOR_ROLES: string[] = Object.keys(DATA.colors[DEFAULT_BRAND]!['light']!);
export const THEMES: Theme[] = BRANDS.flatMap((brand) => (['light', 'dark'] as const).map((mode) => ({ brand, mode })));
export type { ThemeFinding } from './analyze';

export interface Theme { brand: string; mode: 'light' | 'dark' }
export interface Viewport { width: number; height: number }
export const VIEWPORTS: Record<string, Viewport> = { mobile: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, desktop: { width: 1280, height: 800 } };

export interface PageInput {
  /** Files served at `/<path>`; `index.html` is the page. */
  files: Record<string, string | Uint8Array>;
  themes: Theme[];
  /** Sys colour role names to map computed colours back to. */
  roles: string[];
  viewport?: Viewport;
  /** Screenshot the first theme (and the others when `screenshotAll`). */
  screenshot?: boolean;
  screenshotAll?: boolean;
  timeoutMs?: number;
  chrome?: string;
}

export interface PageResult {
  themes: (ThemeFinding & { screenshot?: string })[];
  /** Uncaught exceptions and console.error output while loading and rendering. */
  errors: string[];
  /** Requests the sandbox blocked (another origin). */
  blocked: string[];
}

/** Where the built runtime lives: dist/preview next to the bundle, or the package's dist when running from source. */
function runtimeDir(): string {
  for (const rel of ['./preview/', '../preview/', '../../dist/preview/', '../dist/preview/']) {
    const dir = fileURLToPath(new URL(rel, import.meta.url));
    if (existsSync(`${dir}runtime.js`)) return dir;
  }
  throw new Error('void_preview runtime not found: build @void-ds/mcp first (bun run build)');
}

const require = createRequire(import.meta.url);
let axeSource: string | undefined;
const axe = () => (axeSource ??= readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));

const TYPES: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', png: 'image/png', svg: 'image/svg+xml' };

function serve(files: Record<string, string | Uint8Array>): Promise<{ server: Server; origin: string }> {
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0]!).replace(/^\/+/, '') || 'index.html';
    const body = files[path];
    if (body === undefined) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.split('.').pop() ?? ''] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const a = server.address();
      resolve({ server, origin: `http://127.0.0.1:${typeof a === 'object' && a ? a.port : 0}` });
    });
  });
}

/** Render a set of files and analyse them in each theme. */
export async function renderPage(input: PageInput): Promise<PageResult> {
  const chrome = input.chrome ?? findChrome();
  if (!chrome) throw new Error('void_preview needs Chrome, Chromium or Edge on this machine. Install one, or set VOID_DS_CHROME to its executable.');
  const viewport = input.viewport ?? VIEWPORTS['desktop']!;
  const timeout = input.timeoutMs ?? 30_000;
  const { server, origin } = await serve(input.files);
  const browser = await Browser.launch(chrome, timeout); // a cold first start can be slow (CI, laptops)
  const errors: string[] = [], blocked: string[] = [];
  try {
    return await withTimeout((async () => {
      const page = await browser.newPage();
      page.on('Runtime.exceptionThrown', (p) => errors.push(String(p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text).split('\n')[0]!.slice(0, 300)));
      page.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push(p.args.map((a: { value?: unknown; description?: string }) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); });
      page.on('Fetch.requestPaused', (p) => {
        const url = String(p.request.url);
        // Late replies after the browser closes are expected; ignore them.
        if (url.startsWith(`${origin}/`)) page.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
        else { blocked.push(url.slice(0, 200)); page.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' }).catch(() => {}); }
      });
      await page.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
      await page.send('Runtime.enable');
      await page.send('Page.enable');
      await page.send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
      await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      const loaded = page.once('Page.loadEventFired', timeout);
      await page.send('Page.navigate', { url: `${origin}/index.html` });
      await loaded;
      await page.evaluate(`new Promise((r) => { const t = Date.now(); (function wait() { if (window.__voidReady || Date.now() - t > 5000) r(true); else setTimeout(wait, 20); })(); })`);
      await page.evaluate(`document.fonts ? document.fonts.ready.then(() => true) : true`);
      await page.evaluate(axe());

      const themes: PageResult['themes'] = [];
      for (const [i, t] of input.themes.entries()) {
        const found = await page.evaluate<Omit<ThemeFinding, 'axe'>>(`(${analyzeInPage.toString()})(${JSON.stringify(input.roles)}, ${JSON.stringify(t.brand)}, ${JSON.stringify(t.mode)})`);
        const axeFound = await page.evaluate<ThemeFinding['axe']>(`(${axeInPage.toString()})()`);
        let screenshot: string | undefined;
        if (input.screenshot !== false && (i === 0 || input.screenshotAll)) {
          // Grow the viewport to the content rather than capturing beyond it, which re-lays out the page.
          const height = Math.min(Math.max(found.height, 120), 2400);
          if (height > viewport.height) await page.send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
          const shot = await page.send<{ data: string }>('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: viewport.width, height, scale: 1 } });
          if (height > viewport.height) await page.send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
          screenshot = shot.data;
        }
        themes.push({ ...found, axe: axeFound, ...(screenshot ? { screenshot } : {}) });
      }
      return { themes, errors: [...new Set(errors)].slice(0, 10), blocked: [...new Set(blocked)].slice(0, 10) };
    })(), timeout, `void_preview timed out after ${Math.round(timeout / 1000)}s`);
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
}

// ── code → page ─────────────────────────────────────────────────────────────

/** Bare specifiers previewed code may import; anything else must be inlined. */
const ALLOWED = new Set(['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client', '@void-ds/react', '@void-ds/prev', '@void-ds/elements', '@void-ds/css']);

export interface CompiledApp { module: string; component: string | undefined }

/**
 * TSX → an ES module the page can import. A snippet with no exports is
 * wrapped as a component, and any component used but not imported or
 * declared is imported from @void-ds/react (as void_validate assumes). The rendered component is the default export,
 * else the first exported function.
 */
export function compileTsx(code: string, voidExports: readonly string[] = voidReactExports()): CompiledApp {
  const IMPORT = /^\s*import\b[^;]*?(?:from\s*['"][^'"]+['"]|['"][^'"]+['"])\s*;?\s*$/gm;
  let src = code;
  if (!/\bexport\b/.test(src)) {
    const imports = [...src.matchAll(IMPORT)].map((m) => m[0]).join('\n');
    const body = src.replace(IMPORT, '').trim();
    src = `${imports}\nexport default function Preview() {\n${/^</.test(body) ? `return (<>${body}</>);` : body}\n}\n`;
  }
  // Components used but never imported or declared are taken from @void-ds/react
  // (agents often paste a component without its imports; void_validate assumes the same).
  const bound = new Set([
    ...[...src.matchAll(/import\s+(?:type\s+)?(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\}|\*\s+as\s+(\w+))?\s*from/g)].flatMap((m) => [m[1], m[3], ...(m[2] ?? '').split(',').map((x) => x.trim().split(/\s+as\s+/).pop())]),
    ...[...src.matchAll(/\b(?:function|class|const|let|var)\s+([A-Z]\w*)/g)].map((m) => m[1]),
  ].filter(Boolean) as string[]);
  const missing = [...new Set([...src.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)].map((m) => m[1]!))].filter((n) => !bound.has(n) && voidExports.includes(n));
  if (missing.length) src = `import { ${missing.join(', ')} } from '@void-ds/react';\n${src}`;
  const r = transformSync('preview.tsx', src, { jsx: { runtime: 'automatic' }, typescript: {} });
  if (r.errors.length) throw new Error(`The code doesn't parse: ${r.errors.map((e) => e.message).join('; ')}`);
  const out = r.code.replace(/^\s*import\s+['"]@void-ds\/(css|elements)[^'"]*['"];?\s*$/gm, '');
  const bad = [...out.matchAll(/\bfrom\s+['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1] ?? m[2]!).filter((s) => !ALLOWED.has(s));
  if (bad.length) throw new Error(`void_preview renders with react and @void-ds/react only; inline or remove these imports: ${[...new Set(bad)].join(', ')}`);
  const component = /\bexport\s+default\b/.test(out) ? 'default' : /export\s+(?:function|const)\s+([A-Z]\w*)/.exec(out)?.[1];
  return { module: out, component };
}

/** Every name @void-ds/react exports (read from the built shim). */
let exportsCache: string[] | undefined;
export function voidReactExports(): string[] {
  return (exportsCache ??= (/export const \{([^}]*)\}/.exec(readFileSync(`${runtimeDir()}shims/void-react.js`, 'utf8'))?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean));
}

/** The runtime files every preview page serves. */
function runtimeFiles(): Record<string, string> {
  const dir = runtimeDir();
  const shims = JSON.parse(readFileSync(`${dir}shims.json`, 'utf8')) as Record<string, string>;
  const files: Record<string, string> = { 'runtime.js': readFileSync(`${dir}runtime.js`, 'utf8'), 'void.css': readFileSync(`${dir}void.css`, 'utf8') };
  for (const f of Object.values(shims)) files[f] = readFileSync(`${dir}${f}`, 'utf8');
  files['importmap.json'] = JSON.stringify({ imports: Object.fromEntries(Object.entries(shims).map(([s, f]) => [s, `/${f}`])) });
  return files;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Page files for TSX (React) or HTML (elements + CSS) code, themed with the first theme. */
export function pageFor(code: string, lang: 'tsx' | 'html', theme: Theme, voidExports: readonly string[] = voidReactExports()): Record<string, string> {
  const files = runtimeFiles();
  const map = files['importmap.json']!;
  const head = (extra = '') => `<!doctype html><html lang="en" data-void-brand="${esc(theme.brand)}" data-void-mode="${esc(theme.mode)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Void DS preview</title><link rel="stylesheet" href="/void.css"><style>body { margin: 0; padding: 16px; }</style><script type="importmap">${map}</script><script type="module" src="/runtime.js"></script>${extra}</head>`;
  if (lang === 'html') {
    const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(code)?.[1] ?? code;
    const styles = [...code.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map((m) => m[0]).join('');
    files['index.html'] = `${head(styles)}<body><main id="root">${body.replace(/<script\b[^>]*\bsrc=[^>]*><\/script>/gi, '')}</main><script type="module">import '/runtime.js'; window.__voidReady = true;</script></body></html>`;
    return files;
  }
  const app = compileTsx(code, voidExports);
  if (!app.component) throw new Error('Nothing to render: export a component (default export, or an exported function with a capitalised name).');
  files['app.js'] = app.module;
  const ref = app.component === 'default' ? 'm.default' : `m[${JSON.stringify(app.component)}]`;
  files['index.html'] = `${head()}<body><div id="root"></div><script type="module">
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
const m = await import('/app.js');
createRoot(document.getElementById('root')).render(createElement(${ref}));
setTimeout(() => { window.__voidReady = true; }, 50);
</script></body></html>`;
  return files;
}
