// Delivery conditions (SPEC-AGENTIC §8.1): the Atlassian matrix, extended.
//
// Every T0+ condition starts from what `void-ds init` really writes for that
// agent, then removes the tiers the condition excludes. So the eval measures
// the shipped artifacts, not a hand-made approximation of them. The one
// deliberate difference: the MCP server runs from this repo's build
// (`node …/packages/mcp/dist/cli.js`) because @void-ds/mcp isn't on npm yet.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from './tasks';
import type { Workspace } from './workspace';

export type Agent = 'claude' | 'codex';
export const AGENTS: Agent[] = ['claude', 'codex'];

export interface Condition {
  id: string;
  summary: string;
  steering: boolean;
  skills: boolean;
  mcp: boolean;
  hook: boolean;
  designMd: boolean;
}

export const CONDITIONS: Condition[] = [
  { id: 'none', summary: 'No Void DS context (the packages are installed, nothing else)', steering: false, skills: false, mcp: false, hook: false, designMd: false },
  { id: 't0', summary: 'T0 steering block only (AGENTS.md)', steering: true, skills: false, mcp: false, hook: false, designMd: false },
  { id: 't0-skills', summary: 'T0 + skills', steering: true, skills: true, mcp: false, hook: false, designMd: false },
  { id: 't0-mcp', summary: 'T0 + MCP server', steering: true, skills: false, mcp: true, hook: false, designMd: false },
  { id: 't0-mcp-hook', summary: 'T0 + MCP + post-edit check hook', steering: true, skills: false, mcp: true, hook: true, designMd: false },
  { id: 'design-md', summary: 'DESIGN.md only (Google-spec file at the app root)', steering: false, skills: false, mcp: false, hook: false, designMd: true },
];

export const MCP_COMMAND = { command: 'node', args: [join(REPO, 'packages/mcp/dist/cli.js')] };
const AGENT_CLI = join(REPO, 'packages/agent/dist/cli.js');

export function conditionById(id: string): Condition {
  const c = CONDITIONS.find((x) => x.id === id);
  if (!c) throw new Error(`unknown condition ${id}: expected ${CONDITIONS.map((x) => x.id).join(', ')}`);
  return c;
}

/** Why a condition can't run for an agent, or undefined when it can. */
export function unsupported(c: Condition, agent: Agent): string | undefined {
  // void-ds init writes no Codex hook (Codex hooks are experimental); a hand-made one wouldn't test what we ship.
  if (agent === 'codex' && c.hook) return 'void-ds init installs no Codex hook (advice only), so there is nothing shipped to measure';
  return undefined;
}

const rm = (ws: Workspace, rel: string) => rmSync(join(ws.dir, rel), { recursive: true, force: true });

/** Write the condition's files into the workspace (before sealBase). */
export function applyCondition(ws: Workspace, c: Condition, agent: Agent) {
  const why = unsupported(c, agent);
  if (why) throw new Error(`${c.id} × ${agent}: ${why}`);
  if (c.designMd) {
    copyFileSync(join(REPO, 'DESIGN.md'), join(ws.dir, 'DESIGN.md'));
    writeFileSync(join(ws.dir, 'AGENTS.md'), 'This app uses the Void DS design system. `DESIGN.md` describes it: read it before building UI.\n');
    if (agent === 'claude') writeFileSync(join(ws.dir, 'CLAUDE.md'), '@AGENTS.md\n');
    return;
  }
  if (!c.steering) return;

  execFileSync('node', [AGENT_CLI, 'init', '--agent', agent, ...(c.hook ? ['--hooks'] : [])], { cwd: ws.dir, stdio: 'pipe' });
  if (!c.skills) { rm(ws, '.claude/skills'); rm(ws, '.agents'); }
  if (c.mcp) localMcp(ws);
  else { rm(ws, '.mcp.json'); rm(ws, '.codex'); }
}

/** Point the MCP config init wrote at this repo's build. */
function localMcp(ws: Workspace) {
  const json = join(ws.dir, '.mcp.json');
  if (existsSync(json)) {
    const o = JSON.parse(readFileSync(json, 'utf8'));
    o.mcpServers['void-ds'] = MCP_COMMAND;
    writeFileSync(json, JSON.stringify(o, null, 2) + '\n');
  }
  const toml = join(ws.dir, '.codex/config.toml');
  if (existsSync(toml)) {
    const block = `[mcp_servers.void-ds]\ncommand = "${MCP_COMMAND.command}"\nargs = [${MCP_COMMAND.args.map((a) => JSON.stringify(a)).join(', ')}]`;
    writeFileSync(toml, readFileSync(toml, 'utf8').replace(/\[mcp_servers\.void-ds\][^#]*/, `${block}\n`));
  }
}
