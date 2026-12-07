// void-ds init (SPEC-AGENTIC §4.1, §4.2.1): set up a consumer project for coding agents.
//
//   void-ds init                     detect the agents (default: Claude Code + Codex) and write everything
//   void-ds init --agent cursor      only these agents (repeatable: claude, codex, cursor)
//   void-ds init --hooks             also install the post-edit `void-ds check --hook` (Claude Code)
//   void-ds init --log               turn on the agent log (MCP --log, .void-ds/ git-ignored)
//   void-ds init --check             report drift (exit 1) without writing; run after upgrading
//   void-ds init --dry-run           show what would change, write nothing
//
// Every write is idempotent: the steering block lives between markers, JSON
// and TOML entries are merged by key, and skills are whole files we own. A
// second run changes nothing.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import pc from 'picocolors';

export type Agent = 'claude' | 'codex' | 'cursor';
export const AGENTS: Agent[] = ['claude', 'codex', 'cursor'];
export interface InitFlags { agent?: string | string[]; hooks?: boolean; log?: boolean; check?: boolean; dryRun?: boolean; cwd?: string }

/** The @void-ds/agent package root: steering.md, skills/ and plugin/ ship next to dist/. */
const PKG = new URL('..', import.meta.url).pathname;
const BEGIN = '<!-- void-ds:begin v1 -->', END = '<!-- void-ds:end -->';
const TOML_BEGIN = '# void-ds:begin v1', TOML_END = '# void-ds:end';

export interface Change { path: string; action: 'create' | 'update'; why: string }
export interface Plan { root: string; agents: Agent[]; runner: string; changes: Change[]; files: Map<string, string>; notes: string[] }

const read = (p: string) => (existsSync(p) ? readFileSync(p, 'utf8') : undefined);

/** Replace the marked block, or append it. */
function withBlock(current: string | undefined, block: string, begin = BEGIN, end = END): string {
  const wrapped = `${begin}\n${block.trim()}\n${end}`;
  if (current === undefined || current.trim() === '') return wrapped + '\n';
  const i = current.indexOf(begin), j = current.indexOf(end);
  if (i >= 0 && j > i) return current.slice(0, i) + wrapped + current.slice(j + end.length);
  return current.replace(/\n*$/, '\n\n') + wrapped + '\n';
}

function mergeJson(current: string | undefined, patch: (o: any) => void): string {
  let obj: any = {};
  if (current?.trim()) {
    try { obj = JSON.parse(current); } catch { throw new Error('existing JSON file is not valid JSON; fix or remove it and re-run'); }
  }
  patch(obj);
  return JSON.stringify(obj, null, 2) + '\n';
}

export function detectAgents(root: string): Agent[] {
  const found: Agent[] = [];
  if (existsSync(join(root, 'CLAUDE.md')) || existsSync(join(root, '.claude')) || existsSync(join(root, '.mcp.json'))) found.push('claude');
  if (existsSync(join(root, '.codex')) || existsSync(join(root, '.agents'))) found.push('codex');
  if (existsSync(join(root, '.cursor'))) found.push('cursor');
  // An AGENTS.md we wrote ourselves (only our block) says nothing about the user's agents.
  const agentsMd = read(join(root, 'AGENTS.md'));
  const own = agentsMd?.replace(new RegExp(`${BEGIN}[\\s\\S]*?${END}`), '').trim();
  if (own && !found.includes('codex')) found.push('codex');
  return found.length ? AGENTS.filter((a) => found.includes(a)) : ['claude', 'codex'];
}

/** Consumer skills: void-ds-contribute is for editing Void DS itself, so apps don't get it. */
function skillDirs(): string[] {
  return readdirSync(join(PKG, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'void-ds-contribute').map((d) => d.name).sort();
}

export function plan(flags: InitFlags = {}): Plan {
  const root = flags.cwd ?? process.cwd();
  const pkgJson = read(join(root, 'package.json'));
  if (!pkgJson) throw new Error(`no package.json in ${root}: run void-ds init at the root of the app`);
  const pkg = JSON.parse(pkgJson);
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const requested = ([] as string[]).concat(flags.agent ?? []).flatMap((a) => String(a).split(',')).filter(Boolean);
  for (const a of requested) if (!AGENTS.includes(a as Agent)) throw new Error(`--agent ${a}: expected ${AGENTS.join(', ')}`);
  const agents = requested.length ? (requested as Agent[]) : detectAgents(root);
  const runner = existsSync(join(root, 'bun.lock')) || existsSync(join(root, 'bun.lockb')) ? 'bunx' : 'npx';
  // The agent log (§8.2) is opt-in: --log adds it, and an existing config that has it keeps it.
  const logOn = !!flags.log || ['.mcp.json', '.cursor/mcp.json', '.codex/config.toml'].some((f) => /["']--log["']/.test(read(join(root, f)) ?? ''));
  const mcp = { command: runner, args: [...(runner === 'npx' ? ['-y', '@void-ds/mcp'] : ['@void-ds/mcp']), ...(logOn ? ['--log'] : [])] };
  const steering = readFileSync(join(PKG, 'steering.md'), 'utf8');
  const files = new Map<string, string>();
  const notes: string[] = [];
  const put = (rel: string, content: string) => files.set(rel, content);
  const cur = (rel: string) => files.get(rel) ?? read(join(root, rel));

  if (logOn) {
    const ignore = cur('.gitignore') ?? '';
    if (!/^\/?\.void-ds\/?\s*$/m.test(ignore)) put('.gitignore', `${ignore.replace(/\n*$/, ignore ? '\n' : '')}.void-ds/\n`);
    notes.push('Agent log on: the MCP server appends to .void-ds/agent-log.jsonl (tool calls, no code; git-ignored). Summarise it with `void-ds report`.');
  }
  if (!Object.keys(deps).some((d) => d.startsWith('@void-ds/'))) notes.push(`No @void-ds/* dependency in package.json yet: ${runner === 'bunx' ? 'bun add' : 'npm i'} @void-ds/react @void-ds/css (or @void-ds/elements).`);

  // T0 steering: AGENTS.md is shared by Codex, Claude Code (via CLAUDE.md) and most other agents.
  if (agents.includes('claude') || agents.includes('codex')) put('AGENTS.md', withBlock(cur('AGENTS.md'), steering));
  if (agents.includes('claude')) {
    const claude = cur('CLAUDE.md');
    if (!claude) put('CLAUDE.md', '@AGENTS.md\n');
    else if (!/^@AGENTS\.md\s*$/m.test(claude)) put('CLAUDE.md', claude.replace(/\n*$/, '\n\n') + '@AGENTS.md\n');
    put('.mcp.json', mergeJson(cur('.mcp.json'), (o) => { o.mcpServers ??= {}; o.mcpServers['void-ds'] = mcp; }));
    for (const s of skillDirs()) put(`.claude/skills/${s}/SKILL.md`, readFileSync(join(PKG, 'skills', s, 'SKILL.md'), 'utf8'));
    if (flags.hooks) {
      const command = `${runner === 'bunx' ? 'bunx' : 'npx'} void-ds check --hook`;
      put('.claude/settings.json', mergeJson(cur('.claude/settings.json'), (o) => {
        o.hooks ??= {}; o.hooks.PostToolUse ??= [];
        const has = o.hooks.PostToolUse.some((e: any) => e.hooks?.some((h: any) => typeof h.command === 'string' && h.command.includes('void-ds check --hook')));
        if (!has) o.hooks.PostToolUse.push({ matcher: 'Edit|Write|MultiEdit', hooks: [{ type: 'command', command }] });
      }));
    }
  }
  if (agents.includes('codex')) {
    const toml = `[mcp_servers.void-ds]\ncommand = "${mcp.command}"\nargs = [${mcp.args.map((a) => `"${a}"`).join(', ')}]`;
    put('.codex/config.toml', withBlock(cur('.codex/config.toml'), toml, TOML_BEGIN, TOML_END));
    for (const s of skillDirs()) {
      put(`.agents/skills/${s}/SKILL.md`, readFileSync(join(PKG, 'skills', s, 'SKILL.md'), 'utf8'));
      const yaml = join(PKG, 'skills', s, 'agents/openai.yaml');
      if (existsSync(yaml)) put(`.agents/skills/${s}/agents/openai.yaml`, readFileSync(yaml, 'utf8'));
    }
    if (flags.hooks) notes.push('Codex hooks are experimental and load only in trusted projects; add `void-ds check --hook` as a post-edit hook by hand if you want it (see /get-started/checking/).');
  }
  if (agents.includes('cursor')) {
    put('.cursor/rules/void.mdc', `---\ndescription: Void DS design system rules for this app's UI\nalwaysApply: true\n---\n\n${withBlock(undefined, steering)}\nSkills (read when the task matches): ${skillDirs().map((s) => `\`node_modules/@void-ds/agent/skills/${s}/SKILL.md\``).join(', ')}.\n`);
    put('.cursor/mcp.json', mergeJson(cur('.cursor/mcp.json'), (o) => { o.mcpServers ??= {}; o.mcpServers['void-ds'] = mcp; }));
  }

  // ESLint: never rewrite a JS config; say exactly what to add.
  const eslint = ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.ts', 'eslint.config.cjs'].find((f) => existsSync(join(root, f)));
  if (eslint && !/@void-ds\/lint/.test(read(join(root, eslint)) ?? '')) {
    notes.push(`${eslint}: add the Void rules → import voidPlugin from '@void-ds/lint/eslint'; then add voidPlugin.configs.recommended to the exported config array (and add @void-ds/lint as a devDependency).`);
  }

  const changes: Change[] = [];
  for (const [rel, content] of files) {
    const before = read(join(root, rel));
    if (before === content) continue;
    changes.push({ path: rel, action: before === undefined ? 'create' : 'update', why: whyOf(rel) });
  }
  return { root, agents, runner, changes, files, notes };
}

function whyOf(rel: string): string {
  if (rel === 'AGENTS.md' || rel.endsWith('void.mdc')) return 'steering block';
  if (rel === 'CLAUDE.md') return 'import AGENTS.md';
  if (rel === '.gitignore') return 'keep the agent log out of git';
  if (rel.endsWith('mcp.json') || rel.endsWith('config.toml')) return 'register the MCP server';
  if (rel.endsWith('settings.json')) return 'post-edit hook';
  return 'skill';
}

export function apply(p: Plan): void {
  for (const c of p.changes) {
    const abs = join(p.root, c.path);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, p.files.get(c.path)!);
  }
}

export async function init(flags: InitFlags): Promise<number> {
  const p = plan(flags);
  const rel = (s: string) => relative(process.cwd(), join(p.root, s)) || s;
  const mode = flags.check ? 'check' : flags.dryRun ? 'dry-run' : 'write';
  console.log(`${pc.bold('void-ds init')} · agents: ${p.agents.join(', ')} · ${p.runner}${mode === 'write' ? '' : ` · ${mode}`}`);
  if (!p.changes.length) console.log(pc.green('✓ up to date'));
  for (const c of p.changes) console.log(`  ${c.action === 'create' ? pc.green('+') : pc.yellow('~')} ${rel(c.path)} ${pc.dim(c.why)}`);
  for (const n of p.notes) console.log(`  ${pc.cyan('•')} ${n}`);
  if (mode === 'write') {
    apply(p);
    if (p.changes.length) console.log(pc.green(`✓ wrote ${p.changes.length} file(s)`));
    return 0;
  }
  if (mode === 'check' && p.changes.length) {
    console.error(pc.red(`✗ ${p.changes.length} file(s) out of date; run void-ds init`));
    return 1;
  }
  return 0;
}
