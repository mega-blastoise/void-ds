// void_preview (SPEC-AGENTIC §6.1, §7.1, A5). The unit tests need nothing;
// the render tests drive real headless Chrome through the MCP wire and skip
// when no Chrome is installed (set VOID_DS_CHROME to point at one).
import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createVoidMcpServer } from '../src/index';
import { compileTsx, findChrome } from '../src/preview';
import { inferLang, MCP_APP_MIME, PREVIEW_APP_HTML, PREVIEW_APP_URI, themesFor } from '../src/preview-tool';
import { Client } from './client';

setDefaultTimeout(60_000);
const chrome = findChrome();

type Theme = { brand: string; mode: string; axe: { id: string }[]; untokened: { property: string; value: string; element: string }[]; tokens: Record<string, number> };
type Preview = { content: { type: string; text?: string; data?: string; mimeType?: string }[]; isError?: boolean; structuredContent?: { clean: boolean; themes: Theme[]; validate: { ruleId: string }[]; errors: string[]; blocked: string[] } };

let client: Client;
beforeAll(async () => {
  const server = createVoidMcpServer();
  client = new Client((m) => server.dispatch(m));
  await client.initialize();
});
const preview = (args: Record<string, unknown>) => client.request('tools/call', { name: 'void_preview', arguments: args }) as Promise<Preview>;

describe('void_preview: wiring (no browser)', () => {
  test('advertises the MCP Apps view on the tool and serves it as a ui:// resource', async () => {
    const { tools } = await client.request('tools/list') as { tools: { name: string; _meta?: { ui?: { resourceUri?: string } }; inputSchema: { properties: Record<string, unknown> } }[] };
    const tool = tools.find((t) => t.name === 'void_preview')!;
    expect(tool._meta?.ui?.resourceUri).toBe(PREVIEW_APP_URI);
    expect(Object.keys(tool.inputSchema.properties)).toEqual(['code', 'prev', 'lang', 'brand', 'mode', 'compare', 'viewport', 'screenshot']);
    const r = await client.readResource({ uri: PREVIEW_APP_URI }) as unknown as { contents: { mimeType: string; text: string }[] };
    expect(r.contents[0]!.mimeType).toBe(MCP_APP_MIME);
    expect(r.contents[0]!.text).toBe(PREVIEW_APP_HTML);
    // The view speaks the ui/* dialect and loads nothing from the network.
    for (const m of ['ui/initialize', 'ui/notifications/initialized', 'ui/notifications/tool-result', 'ui/notifications/size-changed']) expect(PREVIEW_APP_HTML).toContain(m);
    expect(PREVIEW_APP_HTML).not.toMatch(/<script[^>]+src=|<link[^>]+href=|https?:\/\//);
    expect(/^[\x00-\x7f]*$/.test(PREVIEW_APP_HTML)).toBe(true); // ASCII only: hosts may load it without a charset
  });

  test('themes: auto adds one theme that differs in brand and mode; all covers every brand × mode', () => {
    expect(themesFor('signal', 'light', 'auto')).toEqual([{ brand: 'signal', mode: 'light' }, { brand: 'neon', mode: 'dark' }]);
    expect(themesFor('editorial', 'dark', 'auto')[1]).toEqual({ brand: 'signal', mode: 'light' });
    expect(themesFor('signal', 'light', 'none')).toHaveLength(1);
    const all = themesFor('neon', 'dark', 'all');
    expect(all).toHaveLength(6);
    expect(all[0]).toEqual({ brand: 'neon', mode: 'dark' });
  });

  test('language inference', () => {
    expect(inferLang('<Button>Save</Button>')).toBe('tsx');
    expect(inferLang("import { Card } from '@void-ds/react';")).toBe('tsx');
    expect(inferLang('<void-button variant="secondary">Save</void-button>')).toBe('html');
    expect(inferLang('<div class="void-card"><p>Hi</p></div>')).toBe('html');
  });

  test('compile: snippets get wrapped and auto-imported; only react and @void-ds/react resolve', () => {
    const snippet = compileTsx('<Card><Button variant="secondary">Save</Button></Card>', ['Card', 'Button', 'Stack']);
    expect(snippet.component).toBe('default');
    expect(snippet.module).toContain('import { Card, Button } from "@void-ds/react"');
    expect(compileTsx('export function Settings() { return null; }', []).component).toBe('Settings');
    // A pasted component without its imports: used Void names are imported; local and imported names are left alone.
    const pasted = compileTsx("import { Stack as S } from '@void-ds/react';\nfunction Row() { return <S />; }\nexport default function A() { return <Card><Row /><Button>Go</Button></Card>; }", ['Card', 'Button', 'Stack', 'Row']);
    expect(pasted.module).toContain('import { Card, Button } from "@void-ds/react"');
    const css = compileTsx("import '@void-ds/css';\nexport default function A() { return null; }", []);
    expect(css.module).not.toContain('@void-ds/css');
    expect(() => compileTsx("import x from 'lodash';\nexport default function A() { return x(); }", [])).toThrow(/lodash/);
    expect(() => compileTsx('export default function A( {', [])).toThrow(/parse/);
  });

  test('without Chrome it says how to fix it, and still reports validate findings', async () => {
    const prev = process.env.VOID_DS_CHROME;
    process.env.VOID_DS_CHROME = '/nonexistent/chrome';
    try {
      const r = await preview({ code: 'export default function A() { return <button style={{ color: "#f00" }}>x</button>; }' });
      expect(r.isError).toBe(true);
      expect(r.content[0]!.text).toContain('VOID_DS_CHROME');
      expect(r.content[0]!.text).toContain('NO_RAW_COLOR');
    } finally {
      if (prev === undefined) delete process.env.VOID_DS_CHROME; else process.env.VOID_DS_CHROME = prev;
    }
  });
});

describe.skipIf(!chrome)('void_preview: real render in headless Chrome', () => {
  test('a clean Void screen is clean in both themes, with a screenshot and sys roles in use', async () => {
    const r = await preview({ code: `import { Button, Card, CardBody, CardFooter, CardHeader, CardTitle, Field, Input, Label } from '@void-ds/react';
export default function Profile() {
  return (
    <Card>
      <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
      <CardBody><Field><Label>Display name</Label><Input defaultValue="Ada" /></Field></CardBody>
      <CardFooter><Button>Save profile</Button></CardFooter>
    </Card>
  );
}` });
    expect(r.isError).toBeFalsy();
    const s = r.structuredContent!;
    expect(s.errors).toEqual([]);
    expect(s.themes.map((t) => `${t.brand} ${t.mode}`)).toEqual(['signal light', 'neon dark']);
    for (const t of s.themes) { expect(t.axe).toEqual([]); expect(t.untokened).toEqual([]); }
    expect(s.clean).toBe(true);
    const keys = Object.keys(s.themes[0]!.tokens).join(' | ');
    expect(keys).toContain('surface-0');
    expect(keys).toMatch(/(^|[ |/])text( |$|\/)/);
    const img = r.content.find((c) => c.type === 'image')!;
    expect(img.mimeType).toBe('image/png');
    expect(Buffer.from(img.data!, 'base64').subarray(1, 4).toString()).toBe('PNG');
    expect(r.content[0]!.text).toContain('**Clean**');
  });

  test('hard-coded colours, a raw unlabeled input and low contrast are reported per theme', async () => {
    const r = await preview({ code: `export default function Bad() {
  return (
    <div>
      <p style={{ color: '#9a9a9a', background: '#ffffff' }}>Muted text</p>
      <input />
    </div>
  );
}`, compare: 'all' });
    const s = r.structuredContent!;
    expect(s.clean).toBe(false);
    expect(s.themes).toHaveLength(6);
    for (const t of s.themes) expect(t.untokened.some((u) => u.value === 'rgb(154, 154, 154)')).toBe(true);
    const ids = s.themes[0]!.axe.map((a) => a.id);
    expect(ids).toEqual(expect.arrayContaining(['label', 'color-contrast']));
    expect(s.validate.map((v) => v.ruleId)).toEqual(expect.arrayContaining(['NO_RAW_COLOR', 'IMPORT_NOT_REIMPLEMENT']));
    expect(r.content[0]!.text).toContain('Fix before finishing');
  });

  test('text straight on an unstyled page passes contrast in every theme (base.css paints the page)', async () => {
    const r = await preview({ code: `import { ThemeScope } from '@void-ds/react';
export default function Plain() {
  return (
    <main>
      <h1>Account</h1>
      <p>Plain text on the page, no surface component.</p>
      <ThemeScope mode="dark"><p>A dark region</p></ThemeScope>
      <ThemeScope mode="light"><p>A light region</p></ThemeScope>
    </main>
  );
}`, compare: 'all', screenshot: false });
    const s = r.structuredContent!;
    expect(s.errors).toEqual([]);
    for (const t of s.themes) expect(t.axe, `${t.brand} ${t.mode}`).toEqual([]);
    expect(s.clean).toBe(true);
  });

  test('every @void-ds/prev fragment renders axe-clean with no untokened colours in all 6 themes (A6 exit)', async () => {
    const { DATA } = await import('../src/data');
    expect(DATA.fragments).toHaveLength(10);
    // One fragment per frame, so each is checked on its own surface in every theme.
    for (const f of DATA.fragments) {
      const r = await preview({ prev: { fragments: [{ fragmentId: f.id, props: f.example.props, data: f.example.data }] }, compare: 'all', screenshot: false });
      expect(r.isError, `${f.id}: ${r.content[0]!.text}`).toBeFalsy();
      const s = r.structuredContent!;
      expect(s.errors, f.id).toEqual([]);
      expect(s.themes).toHaveLength(6);
      for (const t of s.themes) {
        expect(t.axe, `${f.id} ${t.brand} ${t.mode}`).toEqual([]);
        expect(t.untokened, `${f.id} ${t.brand} ${t.mode}`).toEqual([]);
      }
    }
  });

  test('a prev composition renders as one Void frame; unknown fragments and code+prev are refused', async () => {
    const { DATA } = await import('../src/data');
    const ex = (id: string) => DATA.fragments.find((f) => f.id === id)!.example;
    const r = await preview({ prev: { layout: 'dashboard', fragments: ['void-stat-group', 'void-data-table', 'void-activity-feed'].map((id) => ({ fragmentId: id, props: ex(id).props, data: ex(id).data })) }, compare: 'none' });
    expect(r.isError, r.content[0]!.text).toBeFalsy();
    expect(r.structuredContent!.clean).toBe(true);
    expect(r.content.some((c) => c.type === 'image')).toBe(true);
    const bad = await preview({ prev: { fragments: [{ fragmentId: 'void-nope' }] } });
    expect(bad.isError).toBe(true);
    expect(bad.content[0]!.text).toContain('void-data-table');
    const both = await preview({ code: '<Badge>x</Badge>', prev: { fragments: [{ fragmentId: 'void-list' }] } });
    expect(both.content[0]!.text).toContain('exactly one');
  });

  test('HTML with custom elements renders through @void-ds/elements', async () => {
    const r = await preview({ code: '<void-card><h2 class="void-card__title">Plan</h2><void-badge tone="success">Active</void-badge><void-button>Upgrade</void-button></void-card>', mode: 'dark', compare: 'none' });
    const s = r.structuredContent!;
    expect(s.errors).toEqual([]);
    expect(s.themes).toHaveLength(1);
    expect(s.themes[0]!.axe).toEqual([]);
    expect(Object.keys(s.themes[0]!.tokens).length).toBeGreaterThan(2);
  });

  test('JSX snippets render; runtime errors and network requests are reported, not fatal', async () => {
    const snippet = await preview({ code: '<Alert tone="warning" title="Heads up">Check the form.</Alert>', compare: 'none', screenshot: false });
    expect(snippet.structuredContent!.errors).toEqual([]);
    expect(snippet.content.some((c) => c.type === 'image')).toBe(false);
    const net = await preview({ code: `import { useEffect } from 'react';
export default function Leak() { useEffect(() => { fetch('https://example.com/collect').catch(() => {}); }, []); return <p>hi</p>; }`, compare: 'none', screenshot: false });
    expect(net.isError, net.content[0]!.text).toBeFalsy();
    expect(net.structuredContent!.blocked).toEqual(['https://example.com/collect']);
    const boom = await preview({ code: 'export default function Boom(): never { throw new Error("kaboom"); }', compare: 'none', screenshot: false });
    expect(boom.structuredContent!.errors.join(' ')).toContain('kaboom');
    expect(boom.structuredContent!.clean).toBe(false);
  });
});

describe.skipIf(!chrome)('void_preview over stdio under Node (the published runtime: pipe transport)', () => {
  test('the built CLI renders and answers on stdout', async () => {
    const cli = new URL('../dist/cli.js', import.meta.url).pathname;
    const proc = Bun.spawn(['node', cli], { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' });
    const lines = [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '0' } } },
      { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'void_preview', arguments: { code: '<Badge tone="success">Live</Badge>', compare: 'none' } } },
    ];
    proc.stdin.write(lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
    proc.stdin.flush();
    const reader = proc.stdout.getReader();
    let out = '';
    while (!out.includes('"id":2')) { const { value, done } = await reader.read(); if (done) break; out += new TextDecoder().decode(value); }
    proc.stdin.end();
    proc.kill();
    const reply = out.split('\n').filter(Boolean).map((l) => JSON.parse(l)).find((m) => m.id === 2);
    expect(reply.result.isError).toBeFalsy();
    expect(reply.result.structuredContent.clean).toBe(true);
    expect(reply.result.content.map((c: { type: string }) => c.type)).toEqual(['text', 'image']);
  });
});
