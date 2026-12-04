// MCP client tests per tool (SPEC-AGENTIC §9, A4 exit criteria): every tool
// answers, stays within the response budget, and errors helpfully. The client
// is test/client.ts: plain JSON-RPC against dispatch(), stdio or HTTP.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { join } from 'node:path';
import { createVoidMcpServer, PAGE_CHARS, parseListen, serveHttp } from '../src/index';
import { choose } from '../src/choose';
import { Client, type Res } from './client';

setDefaultTimeout(60_000);
const repo = join(import.meta.dir, '../../..');

async function connect(options = {}) {
  const server = createVoidMcpServer(options);
  const client = new Client((m) => server.dispatch(m));
  await client.initialize();
  return client;
}
let client: Client;
const call = async (name: string, args: Record<string, unknown> = {}) => {
  const r = (await client.callTool({ name, arguments: args })) as Res;
  const text = r.content.map((c) => c.text ?? '').join('\n');
  expect(text.length).toBeLessThanOrEqual(PAGE_CHARS + 200); // ≈ 4k-token budget
  return { text, isError: !!r.isError };
};

beforeAll(async () => { client = await connect(); });

describe('consumer tools', () => {
  test('lists the §6.1 tools (void_preview lands in A5) and no contributor tools', async () => {
    const names = (await client.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual(['void_choose_token', 'void_component', 'void_contrast', 'void_migrate', 'void_overview', 'void_pattern', 'void_rules', 'void_search', 'void_tokens', 'void_validate']);
  });

  test('every tool is annotated read-only', async () => {
    for (const t of (await client.listTools()).tools) expect(t.annotations?.readOnlyHint).toBe(true);
  });

  test('void_overview: brands, setup, top rules in steering order', async () => {
    const { text } = await call('void_overview');
    expect(text).toContain("import '@void-ds/css'");
    for (const b of ['signal', 'neon', 'editorial']) expect(text).toContain(b);
    expect(text.indexOf('IMPORT_NOT_REIMPLEMENT')).toBeLessThan(text.indexOf('PRIMARY_ONCE'));
  });

  test('void_search ranks by intent and says why', async () => {
    const confirm = await call('void_search', { query: 'confirm before deleting a project' });
    expect(confirm.text.split('\n')[0]).toMatch(/AlertDialog|destructive-confirmation/);
    expect(confirm.text).toContain('why:');
    expect((await call('void_search', { query: 'sign in form', kind: 'pattern' })).text.split('\n')[0]).toContain('sign-in');
    expect((await call('void_search', { query: 'danger text', kind: 'token' })).text).toContain('--void-sys-color-danger-fg');
    expect((await call('void_search', { query: 'qzxv' })).text).toContain('No match');
  });

  test('void_component: props with attributes, a11y, vars, example source; sections; unknown names', async () => {
    const { text } = await call('void_component', { name: 'Button' });
    expect(text).toContain('`variant`');
    expect(text).toContain('data-variant');
    expect(text).toContain('--void-button-bg');
    expect(text).toMatch(/## Example `button\//);
    const only = await call('void_component', { name: 'alertdialog', sections: ['props'] });
    expect(only.text).toContain('## Props');
    expect(only.text).not.toContain('## Example');
    const bad = await call('void_component', { name: 'Buton' });
    expect(bad.isError).toBe(true);
    expect(bad.text).toContain('Button');
  });

  test('paginate cuts at a line and resumes from the cursor', async () => {
    const { paginate } = await import('../src/page');
    const text = Array.from({ length: 50 }, (_, i) => `line ${i}`).join('\n');
    const a = paginate(text, undefined, 100);
    expect(a.next).toBeDefined();
    expect(a.text).toContain(`cursor "${a.next}"`);
    const b = paginate(text, a.next, 100);
    expect(b.text.startsWith(`line ${a.text.split('\n').filter((l) => l.startsWith('line')).length}`)).toBe(true);
  });

  test('long answers paginate with a cursor', async () => {
    const first = await call('void_pattern', { id: 'long-form-article' });
    const cursor = /cursor "(\d+)"/.exec(first.text)?.[1];
    expect(cursor).toBeDefined();
    const second = await call('void_pattern', { id: 'long-form-article', cursor });
    expect(second.text).not.toBe(first.text);
    expect(second.text.length).toBeGreaterThan(0);
  });

  test('void_pattern: react source and html markup', async () => {
    const react = await call('void_pattern', { id: 'sign-in' });
    expect(react.text).toContain("from '@void-ds/react'");
    expect(react.text).toContain('export function SignIn');
    const html = await call('void_pattern', { id: 'sign-in', variant: 'html' });
    expect(html.text).toContain('class="void-');
    expect((await call('void_pattern', { id: 'nope' })).isError).toBe(true);
  });

  test('void_tokens: resolved values per brand × mode', async () => {
    const { text } = await call('void_tokens', { role: 'accent-fg', brand: 'neon', mode: 'dark' });
    expect(text).toContain('--void-sys-color-accent-fg');
    expect(text).toMatch(/dark #[0-9a-f]{6}/);
    expect((await call('void_tokens', { query: 'space' })).text).toContain('--void-sys-space');
  });

  test('void_choose_token maps intents to roles with a contrast check', async () => {
    expect(choose('error text on a card')).toMatchObject({ role: 'danger-fg', background: 'surface-raised' });
    expect(choose('label on the primary button').role).toBe('accent-fg');
    expect(choose('border of a warning banner').role).toBe('warning-border');
    expect(choose('background of a success alert').role).toBe('success-wash');
    expect(choose('muted caption in a dialog')).toMatchObject({ role: 'text-muted', background: 'surface-overlay' });
    const { text } = await call('void_choose_token', { intent: 'error text on a card' });
    expect(text).toContain('--void-sys-color-danger-fg');
    expect(text).toMatch(/:1 on `surface-raised` \(min 4.5\) pass/);
    expect(text).toContain('tone="danger"');
  });

  test('void_rules by id and scope', async () => {
    expect((await call('void_rules', { ids: ['primary_once'] })).text).toContain('## PRIMARY_ONCE · SHOULD');
    const a11y = await call('void_rules', { scope: 'a11y' });
    expect(a11y.text).toContain('ICON_BUTTON_LABEL');
    expect(a11y.text).not.toContain('NO_RAW_SPACING');
    expect((await call('void_rules', { ids: ['NOPE'] })).isError).toBe(true);
  });

  test('void_validate: same engine as void-ds check (tsx, css, html)', async () => {
    const tsx = JSON.parse((await call('void_validate', { lang: 'tsx', code: 'export const A = () => <Button variant="primary" style={{ color: "#f00" }}>OK</Button>;' })).text);
    expect(tsx.ok).toBe(false);
    expect(tsx.violations.map((v: { ruleId: string }) => v.ruleId)).toEqual(expect.arrayContaining(['MANIFEST_PROPS', 'NO_RAW_COLOR', 'LABEL_VERB_FIRST']));
    const css = JSON.parse((await call('void_validate', { lang: 'css', code: '.x { color: #fff; padding: 8px; }' })).text);
    expect(css.violations.map((v: { ruleId: string }) => v.ruleId)).toEqual(expect.arrayContaining(['NO_RAW_COLOR', 'NO_RAW_SPACING']));
    const html = JSON.parse((await call('void_validate', { lang: 'html', code: '<p>hi</p>\n<div style="color: #000">x</div>' })).text);
    expect(html.violations[0]).toMatchObject({ ruleId: 'NO_RAW_COLOR', line: 2 });
    expect(JSON.parse((await call('void_validate', { lang: 'tsx', code: "import { Button } from '@void-ds/react';\nexport const A = () => <Button>Save draft</Button>;" })).text).ok).toBe(true);
  });

  test('void_contrast matches the tokens gate', async () => {
    const report = await Bun.file(join(repo, 'packages/tokens/dist/reports/contrast.json')).json();
    const gate = report.signal.find((p: { fg: string; bg: string; mode: string }) => p.fg === 'text-muted' && p.bg === 'surface-raised' && p.mode === 'dark');
    const { text } = await call('void_contrast', { fg: 'text-muted', bg: '--void-sys-color-surface-raised', brand: 'signal', mode: 'dark' });
    expect(text).toContain(`${Math.round(gate.ratio * 100) / 100}:1`);
    expect((await call('void_contrast', { fg: '#ffffff', bg: '#000', mode: 'light' })).text).toContain('21:1');
    expect((await call('void_contrast', { fg: 'not-a-role', bg: 'text' })).isError).toBe(true);
  });

  test('void_migrate: no breaking releases yet', async () => {
    expect((await call('void_migrate', { from: '0.0.0' })).text).toContain('No breaking changes');
  });
});

describe('resources and prompts', () => {
  test('static resources and templates', async () => {
    const uris = (await client.listResources()).resources.map((r) => r.uri);
    for (const u of ['void://overview', 'void://rules', 'void://design.md', 'void://catalog', 'void://components/Button', 'void://patterns/sign-in', 'void://tokens/signal/dark']) expect(uris).toContain(u);
    const read = async (uri: string) => ((await client.readResource({ uri })).contents[0] as { text: string }).text;
    expect(await read('void://components/Dialog')).toContain('# Dialog');
    expect(await read('void://tokens/editorial/light')).toContain('editorial · light');
    expect(JSON.parse(await read('void://catalog')).components.length).toBeGreaterThan(30);
    expect(await read('void://design.md')).toContain('# Void DS');
    expect(await read('void://docs/get-started/checking')).toContain('void-ds check');
  });

  test('prompts', async () => {
    expect((await client.listPrompts()).prompts.map((p) => p.name).sort()).toEqual(['build-screen', 'new-brand', 'review-diff']);
    const p = await client.getPrompt({ name: 'build-screen', arguments: { description: 'billing settings' } });
    expect((p.messages[0]!.content as { text: string }).text).toContain('void_validate');
  });
});

describe('contributor mode (--repo)', () => {
  let contrib: Client;
  beforeAll(async () => { contrib = await connect({ repo }); });
  const ccall = async (name: string, args: Record<string, unknown>) => ((await contrib.callTool({ name, arguments: args })) as Res).content[0]!.text!;

  test('adds void_impact, void_gate, void_story_states', async () => {
    const names = (await contrib.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(['void_impact', 'void_gate', 'void_story_states']));
  });

  test('void_impact for a component and a token', async () => {
    const button = JSON.parse(await ccall('void_impact', { target: 'Button' }));
    expect(button.stylesheet).toBe('packages/css/src/components/button.css');
    expect(button.element.tag).toBe('void-button');
    expect(button.docs).toContain('apps/docs/content/components/button.md');
    expect(button.patterns.length).toBeGreaterThan(0);
    expect(button.contrastPairs.length).toBeGreaterThan(0);
    const token = JSON.parse(await ccall('void_impact', { target: 'accent-fg' }));
    expect(token).toMatchObject({ kind: 'token', name: '--void-sys-color-accent-fg' });
    expect(token.components).toContain('Button');
    expect(token.contrastPairs.join(' ')).toContain('accent-fg on accent');
  });

  test('void_story_states finds every state shown', async () => {
    expect(JSON.parse(await ccall('void_story_states', { component: 'Button' }))).toMatchObject({ component: 'Button', missing: [] });
  });

  test('void_gate runs a gate and returns structured output', async () => {
    const r = JSON.parse(await ccall('void_gate', { name: 'design' }));
    expect(r).toMatchObject({ gate: 'design', ok: true, failures: [] });
  });

  test('--repo is rejected outside the monorepo', async () => {
    const { main } = await import('../src/main');
    await expect(main({ repo: '/tmp' })).rejects.toThrow('not a void-ds monorepo');
  });
});

describe('http (loopback only)', () => {
  test('parseListen refuses non-loopback hosts', () => {
    expect(parseListen(true)).toEqual({ host: '127.0.0.1', port: 7431 });
    expect(parseListen('localhost:9000')).toEqual({ host: 'localhost', port: 9000 });
    expect(() => parseListen('0.0.0.0:7431')).toThrow('loopback');
  });

  let server: Awaited<ReturnType<typeof serveHttp>>;
  let url: string;
  afterAll(() => server?.close());
  beforeAll(async () => {
    server = await serveHttp('127.0.0.1:0');
    url = `http://127.0.0.1:${(server.address() as { port: number }).port}/mcp`;
  });
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });

  test('serves MCP on /mcp: initialize, tools/call, notifications', async () => {
    const c = new Client(async (m) => { const r = await post(m); return r.status === 202 ? undefined : r.json(); });
    expect((await c.initialize()).serverInfo.name).toBe('void-ds');
    expect((await c.callTool({ name: 'void_overview', arguments: {} })).content[0]!.text).toContain('# Void DS');
    expect((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202);
  });

  test('rejects foreign Host and Origin, wrong paths and methods, bad bodies', async () => {
    const ping = { jsonrpc: '2.0', id: 1, method: 'ping' };
    expect((await post(ping, { host: 'evil.example' })).status).toBe(403);
    expect((await post(ping, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await post(ping, { origin: 'http://localhost:3000' })).status).toBe(200);
    expect((await fetch(url.replace('/mcp', '/other'), { method: 'POST', body: '{}' })).status).toBe(404);
    expect((await fetch(url)).status).toBe(405);
    expect((await fetch(url, { method: 'DELETE' })).status).toBe(405);
    expect((await post('{nope')).status).toBe(400);
    expect((await post(ping, { 'mcp-protocol-version': '1999-01-01' })).status).toBe(400);
    expect((await post(ping, { 'mcp-protocol-version': '2025-06-18' })).status).toBe(200);
  });
});

describe('protocol (JSON-RPC 2.0 + MCP lifecycle)', () => {
  const server = createVoidMcpServer();
  const rpc = (m: unknown) => server.dispatch(m) as Promise<any>;

  test('initialize negotiates the protocol version and advertises capabilities', async () => {
    const r = (await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } } })).result;
    expect(r.protocolVersion).toBe('2025-06-18');
    expect(Object.keys(r.capabilities).sort()).toEqual(['prompts', 'resources', 'tools']);
    expect(r.instructions).toContain('void_overview');
    expect((await rpc({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } })).result.protocolVersion).toBe('2025-11-25');
  });

  test('notifications and client responses get no reply; ping answers {}', async () => {
    expect(await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeUndefined();
    expect(await rpc({ jsonrpc: '2.0', id: 9, result: {} })).toBeUndefined();
    expect(await rpc({ jsonrpc: '2.0', id: 'a', method: 'ping' })).toEqual({ jsonrpc: '2.0', id: 'a', result: {} });
  });

  test('error codes: invalid request, batch, unknown method, unknown tool/resource/prompt', async () => {
    expect((await rpc({ id: 1, method: 'ping' })).error.code).toBe(-32600);
    expect((await rpc([{ jsonrpc: '2.0', id: 1, method: 'ping' }])).error.code).toBe(-32600);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'ping', params: [1] })).error.code).toBe(-32600);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'sampling/createMessage' })).error.code).toBe(-32601);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'void_nope' } })).error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'resources/read', params: { uri: 'void://nope' } })).error.code).toBe(-32002);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'prompts/get', params: { name: 'nope' } })).error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'prompts/get', params: { name: 'build-screen', arguments: {} } })).error.code).toBe(-32602);
  });

  test('bad tool arguments are an isError result the model can act on', async () => {
    const r = (await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'void_validate', arguments: { code: 'x', lang: 'rust' } } })).result;
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain('lang');
  });

  test('tools advertise JSON Schema generated from zod; prompts list their arguments', async () => {
    const tools = (await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' })).result.tools;
    const search = tools.find((t: { name: string }) => t.name === 'void_search');
    expect(search.inputSchema).toMatchObject({ type: 'object', required: ['query'], properties: { kind: { enum: ['component', 'pattern', 'token', 'rule', 'doc'] } } });
    expect(tools.find((t: { name: string }) => t.name === 'void_overview').inputSchema).toEqual({ type: 'object', properties: {} });
    const prompts = (await rpc({ jsonrpc: '2.0', id: 2, method: 'prompts/list' })).result.prompts;
    expect(prompts.find((p: { name: string }) => p.name === 'review-diff').arguments).toEqual([{ name: 'diff', description: 'The diff; omit to review the working tree', required: false }]);
    const templates = (await rpc({ jsonrpc: '2.0', id: 3, method: 'resources/templates/list' })).result.resourceTemplates.map((t: { uriTemplate: string }) => t.uriTemplate);
    expect(templates).toContain('void://docs/{+path}');
  });

  test('stdio: newline-delimited JSON-RPC from the CLI', async () => {
    const proc = Bun.spawn(['bun', join(import.meta.dir, '../src/cli.ts')], { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' });
    const lines = [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '0' } } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    ].map((m) => JSON.stringify(m)).join('\n') + '\nnot json\n';
    proc.stdin.write(lines);
    await proc.stdin.end();
    const out = (await new Response(proc.stdout).text()).trim().split('\n').map((l) => JSON.parse(l));
    expect(out).toHaveLength(3);
    const byId = (id: unknown) => out.find((r) => r.id === id);
    expect(byId(1).result.serverInfo.name).toBe('void-ds');
    expect(byId(2).result.tools).toHaveLength(10);
    expect(byId(null).error.code).toBe(-32700);
  });
});
