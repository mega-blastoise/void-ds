// The learning loop (SPEC-AGENTIC §8.2–8.3, A7): report, migrate, drift.
import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AgentLogEvent } from '@void-ds/mcp';
import { drift, renderDrift } from '../src/drift';
import { applyRenames, installedVersion, migrate } from '../src/migrate';
import { analyze, readLogs, renderMarkdown } from '../src/report';

setDefaultTimeout(30_000);
const CLI = join(import.meta.dir, '../src/cli.ts');
const run = (cwd: string, args: string[]) => {
  const p = Bun.spawnSync(['bun', CLI, ...args], { cwd, env: { ...process.env, NO_COLOR: '1' } });
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
};

let t = 0;
const ev = (session: string, tool: string, fields: Record<string, unknown> = {}, ok = true): AgentLogEvent =>
  ({ v: 1, t: `2026-12-0${1 + (t++ % 8)}T10:00:00.000Z`, session, tool, ok, ms: 5, ...fields });

describe('void-ds report', () => {
  const events: AgentLogEvent[] = [
    // Three sessions want a date picker (two phrasings), one a kanban board.
    ev('a', 'void_search', { query: 'date picker', gap: 'weak', top: { id: 'Popover' } }),
    ev('b', 'void_search', { query: 'date pickers', gap: 'weak', top: { id: 'Popover' } }),
    ev('c', 'void_search', { query: 'Date picker', gap: 'weak' }),
    ev('c', 'void_search', { query: 'kanban board', gap: 'miss' }),
    ev('a', 'void_search', { query: 'settings page', gap: null }),
    // DESTRUCTIVE_CONFIRM is hit in 3 sessions; is it in steering? (report says either way)
    ...['a', 'b', 'c'].map((s) => ev(s, 'void_validate', { lang: 'tsx', byRule: { DESTRUCTIVE_CONFIRM: 1, NO_RAW_COLOR: s === 'a' ? 2 : 0 }, imports: ['Button', 'Card'] })),
    // Popover fetched in a and b but never imported; Card fetched and imported.
    ev('a', 'void_component', { name: 'Popover', found: true }), ev('b', 'void_component', { name: 'Popover', found: true }),
    ev('a', 'void_component', { name: 'Card', found: true }), ev('b', 'void_component', { name: 'Card', found: true }),
    ev('c', 'void_component', { name: 'DatePicker', found: false }, false),
    ev('a', 'void_preview', { clean: false, axe: ['color-contrast'], untokened: 2, imports: ['Card'] }),
    ev('a', 'void_preview', { clean: true, axe: [], untokened: 0, imports: ['Card'] }),
  ];

  test('groups gaps by meaning, ranks rules, finds dropped components', () => {
    const r = analyze(events);
    expect(r.sessions).toBe(3);
    expect(r.gaps[0]).toMatchObject({ key: 'date picker', sessions: 3, count: 3, kind: 'weak', top: 'Popover' });
    expect(r.gaps[0]!.queries).toEqual(['date picker', 'date pickers', 'Date picker']);
    expect(r.gaps[1]).toMatchObject({ key: 'board kanban', kind: 'miss' });
    expect(r.rules[0]).toMatchObject({ id: 'DESTRUCTIVE_CONFIRM', sessions: 3 });
    expect(r.rules.find((x) => x.id === 'NO_RAW_COLOR')).toMatchObject({ hits: 2, sessions: 1 });
    expect(r.confusing).toEqual([{ component: 'Popover', fetched: 2, imported: 0, rate: 1 }]);
    expect(r.unknown).toEqual([{ name: 'DatePicker', count: 1 }]);
    expect(r.preview).toEqual({ runs: 2, clean: 1, axe: { 'color-contrast': 1 }, untokenedRuns: 1 });
    expect(r.tools['void_component']).toEqual({ calls: 5, errors: 1 });
    const steering = r.rules[0]!.steering;
    expect(r.promote.includes('DESTRUCTIVE_CONFIRM')).toBe(steering === null);
  });

  test('--since filters; markdown names the signals', () => {
    expect(analyze(events, { since: '2026-12-09' }).events).toBe(0);
    const md = renderMarkdown(analyze(events));
    expect(md).toContain('## Knowledge gaps');
    expect(md).toContain('**date picker** (also: "date pickers", "Date picker"): 3 session(s)');
    expect(md).toContain('`Popover`: fetched in 2 session(s), imported in 0');
    expect(md).toContain('`DatePicker` ×1');
  });

  test('reads JSONL, skips torn lines; the CLI explains how to turn the log on', () => {
    const dir = mkdtempSync(join(tmpdir(), 'void-report-'));
    const log = join(dir, 'log.jsonl');
    writeFileSync(log, events.slice(0, 3).map((e) => JSON.stringify(e)).join('\n') + '\n{"v":1,"t":"2026');
    expect(readLogs([log])).toHaveLength(3);
    const ok = run(dir, ['report', log, '--format', 'json']);
    expect(ok.code).toBe(0);
    expect(JSON.parse(ok.out).gaps[0].sessions).toBe(3);
    const missing = run(dir, ['report']);
    expect(missing.code).toBe(1);
    expect(missing.err).toContain('void-ds mcp --log');
  });
});

describe('void-ds migrate codemod', () => {
  const renamed = { Button: 'Action', 'Action.variant': 'kind', 'Card.size': 'density' };

  test('renames Void imports and their uses, and props on Void components only', () => {
    const src = `import { Button, Card } from '@void-ds/react';
import { Button as Mine } from './mine';
export function A() {
  const B = Button;
  return <Card size="sm"><Button variant="primary" onClick={() => {}}>Go</Button><Mine variant="x" /></Card>;
}
`;
    const r = applyRenames('a.tsx', src, renamed);
    expect(r.code).toContain("import { Action, Card } from '@void-ds/react'");
    expect(r.code).toContain('const B = Action;');
    expect(r.code).toContain('<Action kind="primary" onClick={() => {}}>Go</Action>');
    expect(r.code).toContain('<Card density="sm">');
    expect(r.code).toContain('<Mine variant="x" />'); // not Void's
    expect(r.code).toContain("import { Button as Mine } from './mine'");
    expect(r.changes.length).toBe(3);
  });

  test('aliases, namespaces, spreads and files without Void are handled or flagged', () => {
    const aliased = applyRenames('b.tsx', `import { Button as B } from '@void-ds/react';\nconst x = <B variant="a" />;`, renamed);
    expect(aliased.code).toBe(`import { Action as B } from '@void-ds/react';\nconst x = <B kind="a" />;`);
    const ns = applyRenames('c.tsx', `import * as V from '@void-ds/react';\nconst x = <V.Button variant="a" {...rest} />;\nconst y = V['Button'];`, renamed);
    expect(ns.code).toContain('<V.Action');
    expect(ns.manual.join(' ')).toContain('{...spread}');
    expect(ns.manual.join(' ')).toContain('computed access');
    const none = applyRenames('d.tsx', `const Button = 1;`, renamed);
    expect(none.code).toBe('const Button = 1;');
    expect(none.changes).toEqual([]);
  });

  test('the CLI: dry run by default, --apply writes, no migrations says so', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'void-migrate-'));
    mkdirSync(join(dir, 'src'));
    const file = join(dir, 'src/App.tsx');
    writeFileSync(file, `import { Button } from '@void-ds/react';\nexport const A = () => <Button variant="primary">Go</Button>;\n`);
    const fixture = [{ from: '0.1.0', to: '0.2.0', summary: 'Button is now Action.', steps: ['Re-run void-ds init.'], codemods: [], renamed }];
    const cwd = process.cwd();
    const log = console.log;
    let out = '';
    console.log = (s: string) => { out += s; };
    try {
      process.chdir(dir);
      await migrate([], { from: '0.1.0', to: '0.2.0' }, fixture);
      expect(out).toContain('dry run');
      expect(readFileSync(file, 'utf8')).toContain('<Button');
      out = '';
      await migrate([], { from: '0.1.0', to: '0.2.0', apply: true }, fixture);
      expect(out).toContain('Button is now Action.');
      expect(readFileSync(file, 'utf8')).toContain('<Action kind="primary">');
      out = '';
      await migrate([], { from: '0.2.0', to: '0.2.0' }, fixture);
      expect(out).toContain('No breaking changes');
    } finally { process.chdir(cwd); console.log = log; }
  });

  test('installed version comes from node_modules, else the declared range', () => {
    const dir = mkdtempSync(join(tmpdir(), 'void-ver-'));
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { '@void-ds/react': '^0.4.1' } }));
    expect(installedVersion(dir)).toBe('0.4.1');
    mkdirSync(join(dir, 'node_modules/@void-ds/react'), { recursive: true });
    writeFileSync(join(dir, 'node_modules/@void-ds/react/package.json'), JSON.stringify({ version: '0.4.3' }));
    expect(installedVersion(dir)).toBe('0.4.3');
  });
});

describe('void-ds drift', () => {
  test('versions, mixed packages, agent setup and violations in one report', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'void-drift-'));
    cpSync(join(import.meta.dir, 'fixtures/vite-react'), dir, { recursive: true });
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    pkg.dependencies = { ...pkg.dependencies, '@void-ds/react': '0.0.0', '@void-ds/css': '^0.0.0' };
    writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg));
    mkdirSync(join(dir, 'node_modules/@void-ds/react'), { recursive: true });
    writeFileSync(join(dir, 'node_modules/@void-ds/react/package.json'), JSON.stringify({ version: '0.0.0' }));
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src/Bad.tsx'), `import { Button } from '@void-ds/react';\nexport const Bad = () => <Button style={{ color: '#ff0000' }}>Go</Button>;\n`);

    const r = await drift(dir, { latest: '0.3.0' });
    expect(r.outdated).toEqual(['@void-ds/css', '@void-ds/react']);
    expect(r.setup.length).toBeGreaterThan(0); // never ran void-ds init
    expect(r.violations.byRule.map((x) => x.id)).toContain('NO_RAW_COLOR');
    expect(r.drifted).toBe(true);
    const md = renderDrift(r);
    expect(md).toContain('# Void DS drift: action needed');
    expect(md).toContain('(latest 0.3.0)');
    expect(md).toContain('Run `void-ds init` to refresh.');
    const cli = run(dir, ['drift', '--latest', '0.3.0', '--format', 'json']);
    expect(cli.code).toBe(1);
    expect(JSON.parse(cli.out).outdated).toHaveLength(2);
  });
});
