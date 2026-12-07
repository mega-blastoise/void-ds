// Theme robustness, render half (SPEC-AGENTIC §8.1, A5): build the workspace
// app, render it in real Chrome in every brand × mode with the same engine as
// MCP void_preview, and count colours no sys token explains plus axe findings
// with real layout (colour contrast included). Skipped (null) without Chrome.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findChrome, renderPage, SYS_COLOR_ROLES, THEMES } from '@void-ds/mcp/preview';
import type { Task } from '../tasks';

export interface ThemeRender {
  themes: number;
  /** Distinct (element, property, value) colours no sys role explains, across all themes. */
  untokened: number;
  examples: string[];
  /** axe violations (nodes) summed over all themes; contrast included. */
  axe: number;
  axeIds: string[];
  errors: string[];
}

const READY = `<script type="module">setTimeout(() => { window.__voidReady = true; }, 100);</script>`;

/** The app as static files: one browser bundle (JS + CSS) and an index.html that loads it. */
async function pageFiles(dir: string, variant: Task['variant']): Promise<Record<string, string> | { error: string }> {
  const entry = join(dir, variant === 'react' ? 'src/main.tsx' : 'src/main.ts');
  const r = await Bun.build({ entrypoints: [entry], target: 'browser', format: 'esm', naming: '[name].[ext]', define: { 'process.env.NODE_ENV': '"production"' } });
  if (!r.success) return { error: `build failed: ${String(r.logs[0]?.message ?? r.logs[0])}`.slice(0, 300) };
  const files: Record<string, string> = {};
  for (const o of r.outputs) files[o.path.replace(/^.*\//, '')] = await o.text();
  const css = Object.keys(files).filter((f) => f.endsWith('.css')).map((f) => `<link rel="stylesheet" href="/${f}">`).join('');
  if (variant === 'react') {
    files['index.html'] = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>App</title>${css}</head><body><div id="root"></div><script type="module" src="/main.js"></script>${READY}</body></html>`;
    return files;
  }
  // HTML: the agent's page, with the stylesheet and script pointed at the built files.
  let html = readFileSync(join(dir, 'index.html'), 'utf8');
  files['void.css'] = readFileSync(join(dir, 'node_modules/@void-ds/css/dist/void.css'), 'utf8');
  for (const f of readdirSync(join(dir, 'src')).filter((n) => n.endsWith('.css'))) files[`src/${f}`] = readFileSync(join(dir, 'src', f), 'utf8');
  html = html.replace(/href=["'][^"']*@void-ds\/css\/dist\/void\.css["']/g, 'href="/void.css"').replace(/<script\b[^>]*\bsrc=["'][^"']*src\/main\.ts["'][^>]*><\/script>/g, '<script type="module" src="/main.js"></script>');
  files['index.html'] = html.replace(/<\/body>/i, `${css}${READY}</body>`);
  return files;
}

export async function themeRender(dir: string, variant: Task['variant']): Promise<ThemeRender | null> {
  if (!findChrome()) return null;
  const files = await pageFiles(dir, variant);
  if ('error' in files) return { themes: 0, untokened: 0, examples: [], axe: 0, axeIds: [], errors: [files.error] };
  try {
    const r = await renderPage({ files, themes: THEMES, roles: SYS_COLOR_ROLES, screenshot: false, timeoutMs: 60_000 });
    const seen = new Map<string, string>();
    for (const t of r.themes) for (const u of t.untokened) seen.set(`${u.element}|${u.property}`, `${u.property} ${u.value} on ${u.element} (${t.brand} ${t.mode})`);
    const ids = new Set(r.themes.flatMap((t) => t.axe.map((a) => a.id)));
    return {
      themes: r.themes.length,
      untokened: seen.size,
      examples: [...seen.values()].slice(0, 5),
      axe: r.themes.reduce((s, t) => s + t.axe.reduce((n, a) => n + a.nodes.length, 0), 0),
      axeIds: [...ids].sort(),
      errors: r.errors,
    };
  } catch (e) {
    return { themes: 0, untokened: 0, examples: [], axe: 0, axeIds: [], errors: [String(e instanceof Error ? e.message : e).slice(0, 300)] };
  }
}
