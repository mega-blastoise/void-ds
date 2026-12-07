// void_preview (SPEC-AGENTIC §6.1, §7.1) and its MCP Apps view.
//
// The tool always returns Markdown findings plus a PNG screenshot, which any
// MCP client can show. Hosts that support MCP Apps (extension
// io.modelcontextprotocol/ui, spec 2026-01-26) also render
// ui://void-ds/preview: a self-contained page that shows the screenshot and
// findings from the same result. Nothing here writes files.
import * as z from 'zod';
import { BRANDS, DATA, DEFAULT_BRAND } from './data';
import { pageFor, renderPage, SYS_COLOR_ROLES, VIEWPORTS, type PageResult, type Theme } from './preview';
import type { McpServer, ToolResult } from './rpc/mcp';

export const PREVIEW_APP_URI = 'ui://void-ds/preview';
export const MCP_APP_MIME = 'text/html;profile=mcp-app';

type Violation = { ruleId: string; severity: string; line: number; column: number; message: string; fix?: string };
type Validate = (code: string, lang: string) => Promise<Violation[]>;


/** The comparison themes: `auto` adds one theme that differs in both brand and mode (§7.1). */
export function themesFor(brand: string, mode: 'light' | 'dark', compare: 'auto' | 'all' | 'none'): Theme[] {
  const first: Theme = { brand, mode };
  if (compare === 'none') return [first];
  if (compare === 'all') return [first, ...BRANDS.flatMap((b) => (['light', 'dark'] as const).map((m) => ({ brand: b, mode: m }))).filter((t) => t.brand !== brand || t.mode !== mode)];
  const other = BRANDS[(BRANDS.indexOf(brand) + 1) % BRANDS.length]!;
  return [first, { brand: other, mode: mode === 'light' ? 'dark' : 'light' }];
}

/** tsx when the code looks like a module or JSX with components; plain markup is html. */
export const inferLang = (code: string): 'tsx' | 'html' => (/^\s*(import|export)\b|<[A-Z]|className=|\breturn\s*\(/m.test(code) ? 'tsx' : 'html');

/** Markdown findings: what to fix first, then what's in use. */
export function previewReport(r: PageResult, violations: Violation[], viewport: string): { text: string; clean: boolean } {
  const label = (t: { brand: string; mode: string }) => `${t.brand} ${t.mode}`;
  const axeCount = r.themes.reduce((s, t) => s + t.axe.length, 0);
  const untokened = r.themes.reduce((s, t) => s + t.untokened.length, 0);
  const errors = violations.filter((v) => v.severity === 'error').length;
  const clean = !axeCount && !untokened && !errors && !r.errors.length;
  const out = [`# Preview · ${r.themes.map(label).join(' + ')} · ${viewport}`, ''];
  out.push(clean ? '**Clean**: no axe violations, no untokened colours, no validate errors, no runtime errors.' : `**Fix before finishing**: ${[r.errors.length && `${r.errors.length} runtime error(s)`, errors && `${errors} validate error(s)`, axeCount && `${axeCount} axe violation(s)`, untokened && `${untokened} untokened colour(s)`].filter(Boolean).join(', ')}. Then preview again.`);
  if (r.errors.length) out.push('', '## Runtime errors', ...r.errors.map((e) => `- ${e}`));
  if (violations.length) out.push('', '## void_validate', ...violations.slice(0, 15).map((v) => `- ${v.severity} \`${v.ruleId}\` line ${v.line}: ${v.message}${v.fix ? ` → ${v.fix}` : ''}`));
  for (const t of r.themes) {
    if (!t.axe.length && !t.untokened.length) continue;
    out.push('', `## ${label(t)}`);
    for (const a of t.axe) out.push(`- axe \`${a.id}\`${a.impact ? ` (${a.impact})` : ''}: ${a.help} · ${a.nodes.join(', ')}`);
    for (const u of t.untokened) out.push(`- untokened ${u.property} ${u.value} on ${u.element}: use a sys colour role (void_choose_token) or the component's tone`);
  }
  const used = Object.entries(r.themes[0]?.tokens ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
  if (used.length) out.push('', `## Sys colour roles in use (${label(r.themes[0]!)})`, used.map(([role, n]) => `\`${role}\` ×${n}`).join(' · '));
  if (r.blocked.length) out.push('', `## Blocked requests (previews have no network)`, ...r.blocked.map((u) => `- ${u}`));
  out.push('', r.themes.length > 1 ? 'Screenshot: the first theme. The other themes are checked, not pictured.' : 'Screenshot: the theme above.');
  return { text: out.join('\n'), clean };
}

const LAYOUTS = ['single', 'split-horizontal', 'split-vertical', 'grid', 'primary-detail', 'dashboard', 'custom'] as const;
const prevSchema = z.object({
  layout: z.enum(LAYOUTS).optional().describe('prev layout type (default: picked from the fragment count, as prev does)'),
  fragments: z.array(z.object({
    fragmentId: z.string().describe('A @void-ds/prev fragment id (void://catalog → fragments)'),
    props: z.record(z.string(), z.unknown()).optional(),
    data: z.record(z.string(), z.unknown()).optional().describe('Literal data per data key (previews have no data sources): e.g. { rows: [...] }'),
  })).min(1).max(12),
});
export type PrevComposition = z.infer<typeof prevSchema>;

/** A prev composition → the TSX module void_preview renders (the pack's VoidFrame with preview placement). */
export function prevCompositionCode(composition: PrevComposition): string {
  const known = new Set(DATA.fragments.map((f) => f.id));
  const unknown = composition.fragments.map((f) => f.fragmentId).filter((id) => !known.has(id));
  if (unknown.length) throw new Error(`unknown fragment(s): ${unknown.join(', ')}. Available: ${[...known].join(', ')}`);
  return `import { VoidFrame, previewFrame, VOID_FRAGMENTS } from '@void-ds/prev';
const composed = previewFrame(${JSON.stringify(composition)}, VOID_FRAGMENTS);
export default function PrevFrame() { return <VoidFrame frame={composed.frame} fragments={VOID_FRAGMENTS} data={composed.data} />; }
`;
}

export function registerPreview(server: McpServer, validate: Validate): void {
  const viewportSchema = z.union([z.enum(['mobile', 'tablet', 'desktop']), z.object({ width: z.number().int().min(240).max(2560), height: z.number().int().min(240).max(2400) })]);
  server.registerTool('void_preview', {
    title: 'Preview (render, axe, tokens, screenshot)',
    description: 'Render TSX (React + @void-ds/react) or HTML (@void-ds/elements + CSS classes) with the real packages in headless Chrome. Returns axe violations (WCAG A/AA, contrast included), colours no sys token explains, the sys colour roles in use, void_validate findings and a PNG screenshot, for the brand × mode you ask for plus one contrasting theme. Run it after void_validate is clean, fix what it reports, and preview again. TSX: export a component (or pass a JSX snippet); only react, @void-ds/react and @void-ds/prev imports resolve. Or pass `prev` instead of `code`: a @void-ds/prev composition (fragments with literal data, as compose_frame would place them), rendered as a Void frame. Needs Chrome/Chromium/Edge on the machine (or $VOID_DS_CHROME); no network.',
    inputSchema: z.object({
      code: z.string().min(1).max(200_000).optional().describe('TSX or HTML. Required unless `prev` is given'),
      prev: prevSchema.optional().describe('A @void-ds/prev composition to render instead of code'),
      lang: z.enum(['tsx', 'html']).optional().describe('Default: tsx when the code imports, exports or uses a capitalised component tag (<Button>), else html'),
      brand: z.enum(BRANDS as [string, ...string[]]).optional().describe(`Brand (default ${DEFAULT_BRAND})`),
      mode: z.enum(['light', 'dark']).optional().describe('Mode (default light)'),
      compare: z.enum(['auto', 'all', 'none']).optional().describe('Extra themes to check: auto (default) adds one other brand in the other mode; all checks every brand × mode'),
      viewport: viewportSchema.optional().describe('mobile 390, tablet 820, desktop 1280 (default), or {width, height}'),
      screenshot: z.boolean().optional().describe('Include the PNG (default true)'),
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { ui: { resourceUri: PREVIEW_APP_URI } },
  }, async ({ code: source, prev, lang, brand, mode, compare, viewport, screenshot }): Promise<ToolResult> => {
    const fail = (text: string): ToolResult => ({ content: [{ type: 'text', text }], isError: true });
    if (!source === !prev) return fail('Pass exactly one of `code` or `prev`.');
    let code: string;
    try { code = source ?? prevCompositionCode(prev!); } catch (e) { return fail(`void_preview: ${e instanceof Error ? e.message : String(e)}`); }
    const language = prev ? 'tsx' : lang ?? inferLang(code);
    const themes = themesFor(brand ?? DEFAULT_BRAND, mode ?? 'light', compare ?? 'auto');
    const vp = typeof viewport === 'object' ? viewport : VIEWPORTS[viewport ?? 'desktop']!;
    const vpLabel = typeof viewport === 'object' ? `${viewport.width}×${viewport.height}` : `${viewport ?? 'desktop'} ${vp.width}px`;
    // A prev composition is generated code: the fragments are already Void-clean, so only the render is checked.
    const violations = prev ? [] : await validate(code, language);
    let result: PageResult;
    try {
      result = await renderPage({ files: pageFor(code, language, themes[0]!), themes, roles: SYS_COLOR_ROLES, viewport: vp, screenshot: screenshot !== false });
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      return { content: [{ type: 'text', text: `void_preview couldn't render: ${why}${violations.length ? `\n\nvoid_validate found ${violations.length} issue(s) meanwhile:\n${violations.slice(0, 10).map((v) => `- ${v.ruleId} line ${v.line}: ${v.message}`).join('\n')}` : ''}` }], isError: true };
    }
    const { text, clean } = previewReport(result, violations, vpLabel);
    const shot = result.themes[0]?.screenshot;
    return {
      content: [{ type: 'text', text }, ...(shot ? [{ type: 'image' as const, data: shot, mimeType: 'image/png' }] : [])],
      structuredContent: {
        clean,
        viewport: vp,
        themes: result.themes.map(({ screenshot: _, ...t }) => t),
        validate: violations.slice(0, 40),
        errors: result.errors,
        blocked: result.blocked,
      },
    };
  });

  server.registerResource('preview-app', PREVIEW_APP_URI, { title: 'Void DS preview', description: 'MCP Apps view for void_preview results', mimeType: MCP_APP_MIME }, async (uri) => ({
    contents: [{ uri: uri.href, mimeType: MCP_APP_MIME, text: PREVIEW_APP_HTML, _meta: { ui: { prefersBorder: true } } }],
  }));
}

/**
 * The MCP Apps view: vanilla JS speaking the ui/* postMessage dialect
 * (ui/initialize → ui/notifications/initialized → tool-input / tool-result).
 * It shows the screenshot from the result's image content and the findings
 * from structuredContent, and follows the host's light/dark theme.
 */
export const PREVIEW_APP_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Void DS preview</title>
<style>
:root { color-scheme: light dark; --bg: #fff; --fg: #13161c; --muted: #55585f; --line: #e2e6ef; --bad: #b4232c; --ok: #1d7a46; }
:root[data-theme="dark"] { --bg: #0d1017; --fg: #e8ebf1; --muted: #a2a7b1; --line: #2a2f3a; --bad: #ff8a8f; --ok: #6fd69b; }
body { margin: 0; padding: 12px 16px; background: var(--bg); color: var(--fg); font: 14px/1.45 system-ui, sans-serif; }
h1 { font-size: 15px; margin: 0 0 8px; } h2 { font-size: 13px; margin: 14px 0 4px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.verdict { font-weight: 600; } .verdict.bad { color: var(--bad); } .verdict.ok { color: var(--ok); }
img { max-width: 100%; border: 1px solid var(--line); border-radius: 8px; display: block; margin-top: 10px; }
ul { margin: 0; padding-left: 18px; } li { margin: 2px 0; } code { font-size: 12px; }
.muted { color: var(--muted); }
</style></head>
<body><h1 id="title">Void DS preview</h1><p class="muted" id="status">Waiting for the preview...</p><div id="out"></div>
<script>
const send = (msg) => window.parent.postMessage({ jsonrpc: '2.0', ...msg }, '*');
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const theme = (t) => { if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; };
const size = () => send({ method: 'ui/notifications/size-changed', params: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight } });
function render(result) {
  const s = result.structuredContent || {};
  const out = document.getElementById('out'); out.replaceChildren();
  document.getElementById('status').replaceChildren();
  const themes = s.themes || [];
  document.getElementById('title').textContent = 'Void DS preview: ' + themes.map((t) => t.brand + ' ' + t.mode).join(' + ');
  const problems = themes.reduce((n, t) => n + t.axe.length + t.untokened.length, 0) + (s.errors || []).length + (s.validate || []).filter((v) => v.severity === 'error').length;
  out.append(el('p', s.clean ? 'Clean: nothing to fix.' : problems + ' thing(s) to fix before finishing.', 'verdict ' + (s.clean ? 'ok' : 'bad')));
  const img = (result.content || []).find((c) => c.type === 'image');
  if (img) { const i = el('img'); i.alt = 'Rendered preview'; i.src = 'data:' + img.mimeType + ';base64,' + img.data; i.onload = size; out.append(i); }
  const list = (title, items) => { if (!items.length) return; out.append(el('h2', title)); const ul = el('ul'); for (const t of items) ul.append(el('li', t)); out.append(ul); };
  list('Runtime errors', s.errors || []);
  list('void_validate', (s.validate || []).map((v) => v.severity + ' ' + v.ruleId + ' (line ' + v.line + '): ' + v.message));
  for (const t of themes) list(t.brand + ' ' + t.mode, [...t.axe.map((a) => 'axe ' + a.id + ': ' + a.help), ...t.untokened.map((u) => 'untokened ' + u.property + ' ' + u.value + ' on ' + u.element)]);
  if (themes[0]) list('Sys roles in use', Object.entries(themes[0].tokens).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([r, n]) => r + ' x' + n));
  size();
}
window.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.id === 1 && msg.result) { theme(msg.result.hostContext && msg.result.hostContext.theme); send({ method: 'ui/notifications/initialized', params: {} }); return; }
  if (msg.method === 'ui/notifications/tool-input') { document.getElementById('status').textContent = 'Rendering...'; return; }
  if (msg.method === 'ui/notifications/tool-result') { render(msg.params || {}); return; }
  if (msg.method === 'ui/notifications/host-context-changed') theme(msg.params && msg.params.theme);
});
send({ id: 1, method: 'ui/initialize', params: { protocolVersion: '2026-01-26', appCapabilities: {}, clientInfo: { name: 'void-ds-preview', version: '1' } } });
</script></body></html>
`;
