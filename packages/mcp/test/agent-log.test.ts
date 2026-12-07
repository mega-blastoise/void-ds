// The agent log (SPEC-AGENTIC §8.2): opt-in, one line per tool call, no code.
import { describe, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createVoidMcpServer } from '../src/index';
import { gapOf, voidImports } from '../src/agent-log';
import { search } from '../src/search';
import { Client } from './client';

const call = (c: Client, name: string, args: Record<string, unknown>) => c.request('tools/call', { name, arguments: args });

describe('agent log', () => {
  test('off unless asked: no file without a path', async () => {
    const prev = { a: process.env['VOID_DS_AGENT_LOG'], b: process.env['VOID_DS_MCP_LOG'] };
    delete process.env['VOID_DS_AGENT_LOG']; delete process.env['VOID_DS_MCP_LOG'];
    try {
      const server = createVoidMcpServer();
      expect(server.onToolCall).toBeUndefined();
    } finally {
      if (prev.a !== undefined) process.env['VOID_DS_AGENT_LOG'] = prev.a;
      if (prev.b !== undefined) process.env['VOID_DS_MCP_LOG'] = prev.b;
    }
  });

  test('records gaps, components, rule hits and imports; never the code', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'void-log-'));
    const path = join(dir, '.void-ds/agent-log.jsonl');
    const server = createVoidMcpServer({ log: path });
    const c = new Client((m) => server.dispatch(m));
    await c.initialize();
    await call(c, 'void_search', { query: 'settings page' });
    await call(c, 'void_search', { query: 'kanban board' });
    await call(c, 'void_search', { query: 'file upload dropzone' });
    await call(c, 'void_component', { name: 'Card' });
    await call(c, 'void_component', { name: 'Nope' });
    const code = "import { Button, Card as C } from '@void-ds/react';\nexport const SECRET_SOURCE = () => <C><Button style={{ color: '#f00' }}>Go</Button></C>;";
    await call(c, 'void_validate', { code, lang: 'tsx' });
    expect(existsSync(path)).toBe(true);
    const raw = readFileSync(path, 'utf8');
    expect(raw).not.toContain('SECRET_SOURCE');
    expect(raw).not.toContain('#f00');
    const events = raw.trim().split('\n').map((l) => JSON.parse(l));
    expect(events.map((e) => e.tool)).toEqual(['void_search', 'void_search', 'void_search', 'void_component', 'void_component', 'void_validate']);
    expect(new Set(events.map((e) => e.session)).size).toBe(1);
    for (const e of events) { expect(e.v).toBe(1); expect(typeof e.ms).toBe('number'); }
    expect(events.map((e) => e.gap ?? null).slice(0, 3)).toEqual([null, 'miss', 'weak']);
    expect(events[3]).toMatchObject({ name: 'Card', found: true, ok: true });
    expect(events[4]).toMatchObject({ name: 'Nope', found: false, ok: false });
    expect(events[5].imports).toEqual(['Button', 'Card']);
    expect(Object.keys(events[5].byRule)).toContain('NO_RAW_COLOR');
  });

  test('gap thresholds and import extraction', () => {
    expect(gapOf(search('settings page'))).toBeNull();
    expect(gapOf(search('rich text editor'))).toBe('weak'); // "text" alone matches Text
    expect(gapOf([])).toBe('miss');
    expect(voidImports("import type { ButtonProps } from '@void-ds/react';\nimport { Stack, type Tone } from \"@void-ds/react\";\nimport { x } from 'other';")).toEqual(['ButtonProps', 'Stack', 'Tone']);
  });
});
