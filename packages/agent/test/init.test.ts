// void-ds init on three synthetic fixture apps (SPEC-AGENTIC A3 exit: "init idempotent on 3 fixture apps").
import { describe, expect, test } from 'bun:test';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apply, plan } from '../src/init';

const fixture = (name: string) => {
  const dir = mkdtempSync(join(tmpdir(), `void-init-${name}-`));
  cpSync(join(import.meta.dir, 'fixtures', name), dir, { recursive: true });
  return dir;
};
const read = (dir: string, p: string) => readFileSync(join(dir, p), 'utf8');
const SKILLS = readdirSync(join(import.meta.dir, '../skills')).filter((s) => s !== 'void-ds-contribute').sort();

function initTwice(dir: string, flags = {}) {
  const first = plan({ cwd: dir, ...flags });
  expect(first.changes.length).toBeGreaterThan(0);
  apply(first);
  const second = plan({ cwd: dir, ...flags });
  expect(second.changes).toEqual([]); // idempotent: --check is clean after init
  return first;
}

describe('void-ds init', () => {
  test('vite-react (Claude Code detected from CLAUDE.md): keeps existing text, imports AGENTS.md, adds MCP, skills, hook', () => {
    const dir = fixture('vite-react');
    const p = initTwice(dir, { hooks: true });
    expect(p.agents).toEqual(['claude']);
    expect(read(dir, 'CLAUDE.md')).toContain('Use pnpm. Keep components small.');
    expect(read(dir, 'CLAUDE.md')).toMatch(/^@AGENTS\.md$/m);
    const agents = read(dir, 'AGENTS.md');
    expect(agents).toContain('<!-- void-ds:begin v1 -->');
    expect(agents).toContain('void_search');
    expect(JSON.parse(read(dir, '.mcp.json')).mcpServers['void-ds']).toEqual({ command: 'npx', args: ['-y', '@void-ds/mcp'] });
    for (const s of SKILLS) expect(existsSync(join(dir, `.claude/skills/${s}/SKILL.md`))).toBe(true);
    const hooks = JSON.parse(read(dir, '.claude/settings.json')).hooks.PostToolUse;
    expect(hooks).toHaveLength(1);
    expect(hooks[0].hooks[0].command).toBe('npx void-ds check --hook');
    expect(p.notes.join('\n')).toContain('eslint.config.js');
  });

  test('next-app (AGENTS.md + .cursor): Codex and Cursor; other MCP servers kept; block updated in place', () => {
    const dir = fixture('next-app');
    const p = initTwice(dir);
    expect(p.agents).toEqual(['codex', 'cursor']);
    expect(existsSync(join(dir, '.agents/skills/void-ds-contribute'))).toBe(false);
    expect(read(dir, 'AGENTS.md').startsWith('# Agents\n\nRun `npm test` before committing.')).toBe(true);
    expect(read(dir, '.codex/config.toml')).toContain('[mcp_servers.void-ds]\ncommand = "npx"\nargs = ["-y", "@void-ds/mcp"]');
    const cursor = JSON.parse(read(dir, '.cursor/mcp.json')).mcpServers;
    expect(Object.keys(cursor).sort()).toEqual(['github', 'void-ds']);
    expect(read(dir, '.cursor/rules/void.mdc')).toContain('alwaysApply: true');
    for (const s of SKILLS) expect(existsSync(join(dir, `.agents/skills/${s}/agents/openai.yaml`))).toBe(true);
  });

  test('html-elements (nothing configured, bun): defaults to Claude Code + Codex and uses bunx', () => {
    const dir = fixture('html-elements');
    const p = initTwice(dir);
    expect(p.agents).toEqual(['claude', 'codex']);
    expect(p.runner).toBe('bunx');
    expect(read(dir, 'CLAUDE.md')).toBe('@AGENTS.md\n');
    expect(JSON.parse(read(dir, '.mcp.json')).mcpServers['void-ds']).toEqual({ command: 'bunx', args: ['@void-ds/mcp'] });
    expect(read(dir, 'AGENTS.md').match(/void-ds:begin/g)).toHaveLength(1);
  });

  test('a stale steering block is replaced in place; --agent validates', async () => {
    const dir = fixture('next-app');
    apply(plan({ cwd: dir }));
    await Bun.write(join(dir, 'AGENTS.md'), read(dir, 'AGENTS.md').replace('void_search', 'void_old_tool'));
    const drift = plan({ cwd: dir });
    expect(drift.changes.map((c) => c.path)).toEqual(['AGENTS.md']);
    apply(drift);
    expect(read(dir, 'AGENTS.md').match(/void-ds:begin/g)).toHaveLength(1);
    expect(read(dir, 'AGENTS.md')).not.toContain('void_old_tool');
    expect(() => plan({ cwd: dir, agent: 'copilot' })).toThrow('--agent copilot');
    expect(() => plan({ cwd: tmpdir() + '/nope-void' })).toThrow('no package.json');
  });
});

describe('init --log (A7 agent log)', () => {
  test('adds --log to every MCP config, git-ignores .void-ds/, and keeps it on re-run without the flag', () => {
    const dir = fixture('vite-react');
    apply(plan({ cwd: dir, agent: 'claude,codex,cursor', log: true }));
    expect(JSON.parse(read(dir, '.mcp.json')).mcpServers['void-ds'].args).toContain('--log');
    expect(JSON.parse(read(dir, '.cursor/mcp.json')).mcpServers['void-ds'].args).toContain('--log');
    expect(read(dir, '.codex/config.toml')).toContain('"--log"');
    expect(read(dir, '.gitignore')).toMatch(/^\.void-ds\/$/m);
    expect(plan({ cwd: dir, agent: 'claude,codex,cursor' }).changes).toEqual([]);
  });
});

