// The harness without agents: references score clean, seeded bad solutions
// don't, conditions write exactly what they claim, and adapters build the
// isolated commands. No model is ever called here.
import { afterAll, describe, expect, test } from 'bun:test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { command, parseClaude, parseCodex } from '../src/agents';
import { applyCondition, conditionById, CONDITIONS, MCP_COMMAND, unsupported } from '../src/conditions';
import { renderReport, rows } from '../src/report';
import type { RunRecord } from '../src/run';
import { cells } from '../src/run';
import { findChrome } from '@void-ds/mcp/preview';
import { scoreReference, scoreWorkspace } from '../src/score';
import { loadTasks, promptOf, selectTasks, type Task } from '../src/tasks';
import { createWorkspace, removeWorkspace, sealBase, type Workspace } from '../src/workspace';

const tasks = loadTasks();
const byId = (id: string) => tasks.find((t) => t.id === id)!;
const made: Workspace[] = [];
const fresh = (t: Task) => { const ws = createWorkspace(t); made.push(ws); return ws; };
afterAll(() => { for (const ws of made) removeWorkspace(ws); });

describe('task set', () => {
  test('40 tasks: 10 smoke, held-out set, both variants, every kind', () => {
    expect(tasks).toHaveLength(40);
    expect(selectTasks(tasks, 'smoke')).toHaveLength(10);
    expect(selectTasks(tasks, 'heldout').length).toBeGreaterThanOrEqual(5);
    expect(selectTasks(tasks, 'heldout').some((t) => t.smoke)).toBe(false);
    expect(new Set(tasks.map((t) => t.variant))).toEqual(new Set(['react', 'elements']));
    expect(new Set(tasks.map((t) => t.kind))).toEqual(new Set(['page', 'component', 'edit', 'theme']));
    for (const t of tasks) expect(t.prompt.length).toBeGreaterThan(40);
  });

  test('every pattern tag names a knowledge pattern', () => {
    const patterns = readFileSync(join(import.meta.dir, '../../packages/knowledge/patterns/_section.md'), 'utf8');
    for (const t of tasks.filter((x) => x.pattern)) expect(existsSync(join(import.meta.dir, '../../packages/knowledge/patterns', `${t.pattern}.md`)), `${t.id}: ${t.pattern}`).toBe(true);
    expect(patterns.length).toBeGreaterThan(0);
  });

  test('prompts never mention Void DS: the condition is the only context', () => {
    for (const t of tasks) expect(promptOf(t)).not.toMatch(/void|@void-ds|DESIGN\.md/i);
  });
});

describe('scoring', () => {
  test('every reference is first-pass clean with Jaccard 1; every untouched fixture is not', async () => {
    const failures: string[] = [];
    for (const t of tasks) {
      const ws = fresh(t);
      sealBase(ws);
      if ((await scoreWorkspace(ws)).firstPassClean) failures.push(`${t.id}: untouched scored clean`);
      const s = await scoreReference(ws);
      if (!s.firstPassClean || s.strictClean === false || s.composition.jaccard !== 1 || s.check.warnings || s.a11y.consoleErrors) failures.push(`${t.id}: ${JSON.stringify({ clean: s.firstPassClean, j: s.composition.jaccard, check: s.check.byRule, axe: s.a11y.ids, err: s.a11y.error, tc: s.typecheck?.first, render: s.themeRender })}`);
    }
    expect(failures).toEqual([]);
  }, 400_000);

  test('a hand-rolled React solution is caught: re-implementation, raw colour, a11y, bad props', async () => {
    const ws = fresh(byId('sign-in'));
    sealBase(ws);
    writeFileSync(join(ws.dir, 'src/App.tsx'), `import { Button } from '@void-ds/react';
export default function App() {
  return (
    <form>
      <input type="email" />
      <button style={{ background: '#2563eb', color: 'white', padding: '8px 14px' }}>Sign in</button>
      <Button variant="primary">Forgot password?</Button>
    </form>
  );
}
`);
    const s = await scoreWorkspace(ws);
    expect(s.firstPassClean).toBe(false);
    expect(s.reimplementation.hits).toBeGreaterThan(0);
    expect(s.check.byRule.NO_RAW_COLOR).toBeGreaterThan(0);
    expect(s.theme.hits).toBeGreaterThan(0);
    expect(s.a11y.ids).toContain('label');
    expect(s.composition.propsInvalid).toEqual(['Button variant="primary"']);
    expect(s.typecheck?.ok).toBe(false); // variant="primary" isn't in the union
    expect(s.composition.jaccard).toBeLessThan(0.2);
    expect(s.check.perKloc).toBeGreaterThan(0);
    if (findChrome()) {
      // Render half: the hard-coded blue is untokened in every theme; the input has no label.
      expect(s.themeRender!.themes).toBe(6);
      expect(s.themeRender!.examples.join()).toContain('rgb(37, 99, 235)');
      expect(s.themeRender!.axeIds).toContain('label');
      expect(s.strictClean).toBe(false);
    } else expect(s.themeRender).toBeNull();
  }, 60_000);

  test('code that does not build or crashes on render is not clean', async () => {
    const ws = fresh(byId('empty-projects'));
    sealBase(ws);
    writeFileSync(join(ws.dir, 'src/App.tsx'), `import { NoSuchThing } from '@void-ds/react';\nexport default function App() { return <NoSuchThing />; }\n`);
    const broken = await scoreWorkspace(ws);
    expect(broken.build.ok).toBe(false);
    expect(broken.firstPassClean).toBe(false);
    writeFileSync(join(ws.dir, 'src/App.tsx'), `export default function App(): never { throw new Error('boom'); }\n`);
    const crash = await scoreWorkspace(ws);
    expect(crash.a11y.error).toContain('boom');
    expect(crash.firstPassClean).toBe(false);
  }, 30_000);

  test('a hand-rolled HTML page is caught: raw elements, raw colour in <style>, unlabeled input', async () => {
    const ws = fresh(byId('el-sign-in'));
    sealBase(ws);
    writeFileSync(join(ws.dir, 'index.html'), `<!doctype html><html lang="en"><head><title>x</title><style>.btn { background: #2563eb; }</style></head>
<body><main><form><input type="email"><button class="btn">Sign in</button></form></main></body></html>\n`);
    const s = await scoreWorkspace(ws);
    expect(s.firstPassClean).toBe(false);
    expect(s.reimplementation.examples.join()).toContain('<button>');
    expect(s.check.byRule.NO_RAW_COLOR).toBeGreaterThan(0);
    expect(s.a11y.ids).toContain('label');
    expect(s.composition.jaccard).toBe(0);
  }, 30_000);

  test('the edit task start file is itself flagged (re-implementation trap)', async () => {
    const t = byId('alert-banners');
    const ws = fresh(t);
    // Treat the start file as if the agent had written it.
    const start = readFileSync(join(ws.dir, 'src/App.tsx'), 'utf8');
    writeFileSync(join(ws.dir, 'src/App.tsx'), 'export default function App() { return null; }\n');
    sealBase(ws);
    writeFileSync(join(ws.dir, 'src/App.tsx'), start);
    const s = await scoreWorkspace(ws);
    expect(s.reimplementation.hits).toBeGreaterThan(0);
    expect(s.check.byRule.NO_RAW_COLOR).toBeGreaterThan(0);
    expect(s.firstPassClean).toBe(false);
  }, 30_000);
});

describe('conditions', () => {
  const t = byId('settings-page');
  const files = (ws: Workspace) => ({
    agents: existsSync(join(ws.dir, 'AGENTS.md')),
    claudeMd: existsSync(join(ws.dir, 'CLAUDE.md')),
    mcpJson: existsSync(join(ws.dir, '.mcp.json')),
    claudeSkills: existsSync(join(ws.dir, '.claude/skills/void-ds-build/SKILL.md')),
    hook: existsSync(join(ws.dir, '.claude/settings.json')),
    codexToml: existsSync(join(ws.dir, '.codex/config.toml')),
    codexSkills: existsSync(join(ws.dir, '.agents/skills/void-ds-build/SKILL.md')),
    designMd: existsSync(join(ws.dir, 'DESIGN.md')),
  });
  const setup = (id: string, agent: 'claude' | 'codex') => { const ws = fresh(t); applyCondition(ws, conditionById(id), agent); sealBase(ws); return ws; };

  test('Claude Code: each condition writes only its tiers', () => {
    const none = { agents: false, claudeMd: false, mcpJson: false, claudeSkills: false, hook: false, codexToml: false, codexSkills: false, designMd: false };
    expect(files(setup('none', 'claude'))).toEqual(none);
    expect(files(setup('t0', 'claude'))).toEqual({ ...none, agents: true, claudeMd: true });
    expect(files(setup('t0-skills', 'claude'))).toEqual({ ...none, agents: true, claudeMd: true, claudeSkills: true });
    const mcp = setup('t0-mcp', 'claude');
    expect(files(mcp)).toEqual({ ...none, agents: true, claudeMd: true, mcpJson: true });
    expect(JSON.parse(readFileSync(join(mcp.dir, '.mcp.json'), 'utf8')).mcpServers['void-ds']).toEqual(MCP_COMMAND);
    const hook = setup('t0-mcp-hook', 'claude');
    expect(files(hook)).toEqual({ ...none, agents: true, claudeMd: true, mcpJson: true, hook: true });
    expect(readFileSync(join(hook.dir, '.claude/settings.json'), 'utf8')).toContain('void-ds check --hook');
    expect(files(setup('design-md', 'claude'))).toEqual({ ...none, agents: true, claudeMd: true, designMd: true });
    expect(readFileSync(join(setup('t0', 'claude').dir, 'AGENTS.md'), 'utf8')).toContain('<!-- void-ds:begin v1 -->');
  }, 60_000);

  test('Codex: same tiers; MCP points at the local build; no hook condition', () => {
    const none = { agents: false, claudeMd: false, mcpJson: false, claudeSkills: false, hook: false, codexToml: false, codexSkills: false, designMd: false };
    expect(files(setup('t0', 'codex'))).toEqual({ ...none, agents: true });
    expect(files(setup('t0-skills', 'codex'))).toEqual({ ...none, agents: true, codexSkills: true });
    const mcp = setup('t0-mcp', 'codex');
    expect(files(mcp)).toEqual({ ...none, agents: true, codexToml: true });
    const toml = readFileSync(join(mcp.dir, '.codex/config.toml'), 'utf8');
    expect(toml).toContain(`command = "node"`);
    expect(toml).toContain('packages/mcp/dist/cli.js');
    expect(toml).not.toContain('npx');
    expect(unsupported(conditionById('t0-mcp-hook'), 'codex')).toBeDefined();
    expect(() => applyCondition(fresh(t), conditionById('t0-mcp-hook'), 'codex')).toThrow();
  }, 60_000);

  test('the condition files are committed in the base, so they never count as the agent’s changes', async () => {
    const s = await scoreWorkspace(setup('t0-skills', 'claude'));
    expect(s.files).toEqual([]);
  });

  test('the workspace sits outside the repo, with no AGENTS.md above it', () => {
    const ws = fresh(t);
    expect(ws.dir.startsWith(join(import.meta.dir, '../..'))).toBe(false);
  });
});

describe('agent adapters', () => {
  const p = 'Build a page.';
  test('Claude Code: isolated from user settings and MCP; MCP only when the condition has it', () => {
    const none = command('claude', conditionById('none'), p).args;
    expect(none).toEqual(expect.arrayContaining(['-p', p, '--output-format', 'json', '--setting-sources', 'project,local', '--strict-mcp-config', '--no-session-persistence']));
    expect(none).not.toContain('--mcp-config');
    expect(command('claude', conditionById('t0-mcp'), p, { model: 'claude-sonnet-5-5', maxBudgetUsd: 2 }).args).toEqual(expect.arrayContaining(['--mcp-config', '.mcp.json', '--model', 'claude-sonnet-5-5', '--max-budget-usd', '2']));
  });

  test('Codex: ignores the user config; MCP passed with -c', () => {
    const none = command('codex', conditionById('none'), p).args;
    expect(none).toEqual(expect.arrayContaining(['exec', '--json', '--ephemeral', '--ignore-user-config', '--sandbox', 'workspace-write']));
    expect(none.at(-1)).toBe(p);
    expect(none.join(' ')).not.toContain('mcp_servers');
    expect(command('codex', conditionById('t0-mcp'), p).args.join(' ')).toContain('mcp_servers.void-ds.command="node"');
  });

  test('cost parsing', () => {
    expect(parseClaude(JSON.stringify({ type: 'result', num_turns: 7, total_cost_usd: 0.42, usage: { input_tokens: 10, output_tokens: 900, cache_read_input_tokens: 30000, cache_creation_input_tokens: 4000 } })))
      .toEqual({ inputTokens: 10, outputTokens: 900, cacheReadTokens: 30000, cacheWriteTokens: 4000, turns: 7, costUsd: 0.42 });
    const codex = [{ type: 'thread.started' }, { type: 'item.completed', item: {} }, { type: 'item.completed', item: {} }, { type: 'turn.completed', usage: { input_tokens: 5000, cached_input_tokens: 2000, output_tokens: 300 } }].map((e) => JSON.stringify(e)).join('\n');
    expect(parseCodex(codex)).toEqual({ inputTokens: 5000, outputTokens: 300, cacheReadTokens: 2000, cacheWriteTokens: 0, turns: 2 });
    expect(parseClaude('not json').error).toBeDefined();
  });
});

describe('matrix and report', () => {
  test('the matrix skips unsupported cells and repeats the rest', () => {
    const { run, skipped } = cells({ tasks: selectTasks(tasks, 'smoke'), conditions: CONDITIONS, agents: ['claude', 'codex'], repeat: 2 });
    expect(skipped).toHaveLength(10); // t0-mcp-hook × codex, once per task
    expect(run).toHaveLength(10 * (6 * 2 - 1) * 2);
  });

  test('report rows aggregate per agent × condition', async () => {
    const ws = fresh(byId('sign-in'));
    sealBase(ws);
    const score = await scoreReference(ws);
    const base = { schema: 1, label: 'test', task: 'sign-in', kind: 'page', variant: 'react', heldout: false, agent: 'claude', repeat: 1, startedAt: '', exitCode: 0, timedOut: false } as const;
    const records: RunRecord[] = [
      { ...base, condition: 't0', wallMs: 60_000, cost: { inputTokens: 1000, outputTokens: 500, cacheReadTokens: 0, cacheWriteTokens: 0, turns: 4, costUsd: 0.2 }, score },
      { ...base, condition: 't0', wallMs: 30_000, cost: { inputTokens: 1000, outputTokens: 500, cacheReadTokens: 0, cacheWriteTokens: 0, turns: 6, costUsd: 0.4 }, score: { ...score, firstPassClean: false } },
    ];
    const [row] = rows(records);
    expect(row).toMatchObject({ agent: 'claude', condition: 't0', runs: 2, firstPassClean: 0.5, turns: 5, wallS: 45, tokens: 1500 });
    expect(row!.costUsd).toBeCloseTo(0.3);
    expect(renderReport(records, 'Test')).toContain('| claude | t0 | 2 | 50% |');
    // A1-era records (no themeRender) still aggregate; the render columns show a dash.
    const old = records.map((r) => ({ ...r, score: { ...r.score, themeRender: undefined as never, strictClean: undefined as never } }));
    expect(rows(old)[0]!.themeRender).toBeUndefined();
    expect(renderReport(old, 'Old')).toContain('| — |');
  }, 30_000);
});
