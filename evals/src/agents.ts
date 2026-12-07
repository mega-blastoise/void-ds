// Agent adapters: how to run Claude Code and Codex headlessly in a workspace,
// and how to read cost out of what they print. Each adapter only builds a
// command; run.ts decides whether to execute it (it never does without --live).
//
// Isolation, so the condition is the only Void context the agent gets:
// - Claude Code: --setting-sources project,local (no user settings, hooks or
//   plugins), --strict-mcp-config (no user MCP servers), and MCP only from the
//   workspace's .mcp.json when the condition has it.
// - Codex: --ignore-user-config (no ~/.codex/config.toml MCP servers or
//   profiles; auth still comes from CODEX_HOME), --ephemeral, and the MCP
//   server passed with -c only when the condition has it.
// Neither CLI is told about Void DS; the prompt is identical across conditions.
import type { Agent, Condition } from './conditions';
import { MCP_COMMAND } from './conditions';

export interface Command { bin: string; args: string[]; env?: Record<string, string> }
export interface RunOptions { model?: string; maxBudgetUsd?: number }

export interface Cost {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  turns: number;
  costUsd?: number;
  /** The agent's own error, when it stopped on one. */
  error?: string;
}

/** Bash commands the agent may run without approval: the check CLI and the type checker. Everything else stays denied in -p mode. */
const CLAUDE_TOOLS = ['Read', 'Edit', 'Write', 'MultiEdit', 'Glob', 'Grep', 'Skill', 'Bash(npx void-ds check:*)', 'Bash(npx tsc:*)', 'mcp__void-ds'];

export function command(agent: Agent, c: Condition, prompt: string, opts: RunOptions = {}): Command {
  if (agent === 'claude') {
    return {
      bin: 'claude',
      args: [
        '-p', prompt,
        '--output-format', 'json',
        '--permission-mode', 'acceptEdits',
        '--setting-sources', 'project,local',
        '--strict-mcp-config',
        ...(c.mcp ? ['--mcp-config', '.mcp.json'] : []),
        '--allowedTools', ...CLAUDE_TOOLS,
        '--no-session-persistence',
        ...(opts.maxBudgetUsd ? ['--max-budget-usd', String(opts.maxBudgetUsd)] : []),
        ...(opts.model ? ['--model', opts.model] : []),
      ],
    };
  }
  return {
    bin: 'codex',
    args: [
      'exec', '--json', '--ephemeral', '--ignore-user-config',
      '--sandbox', 'workspace-write',
      ...(c.mcp ? ['-c', `mcp_servers.void-ds.command=${JSON.stringify(MCP_COMMAND.command)}`, '-c', `mcp_servers.void-ds.args=${JSON.stringify(MCP_COMMAND.args)}`] : []),
      ...(opts.model ? ['-m', opts.model] : []),
      prompt,
    ],
  };
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/** Claude Code --output-format json: one result object. */
export function parseClaude(stdout: string): Cost {
  let j: Record<string, any> = {};
  try { j = JSON.parse(stdout.trim().split('\n').pop() ?? '{}'); } catch { return { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, turns: 0, error: 'unparseable output' }; }
  const u = j.usage ?? {};
  return {
    inputTokens: num(u.input_tokens), outputTokens: num(u.output_tokens),
    cacheReadTokens: num(u.cache_read_input_tokens), cacheWriteTokens: num(u.cache_creation_input_tokens),
    turns: num(j.num_turns),
    ...(typeof j.total_cost_usd === 'number' ? { costUsd: j.total_cost_usd } : {}),
    ...(j.is_error ? { error: String(j.subtype ?? j.result ?? 'error').slice(0, 300) } : {}),
  };
}

/** Codex exec --json: JSONL events. Usage arrives on turn.completed; each completed item (message, command, tool call) counts as a step. */
export function parseCodex(stdout: string): Cost {
  const cost: Cost = { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, turns: 0 };
  for (const line of stdout.split('\n')) {
    let e: Record<string, any>;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.type === 'turn.completed') {
      cost.inputTokens += num(e.usage?.input_tokens);
      cost.outputTokens += num(e.usage?.output_tokens);
      cost.cacheReadTokens += num(e.usage?.cached_input_tokens);
    } else if (e.type === 'item.completed') cost.turns++;
    else if (e.type === 'turn.failed' || e.type === 'error') cost.error = String(e.error?.message ?? e.message ?? 'error').slice(0, 300);
  }
  return cost;
}

export const parseCost = (agent: Agent, stdout: string): Cost => (agent === 'claude' ? parseClaude(stdout) : parseCodex(stdout));

/** A shell-safe rendering of a command, for --dry-run and the run log. */
export function shellLine(cmd: Command, cwd: string): string {
  const q = (s: string) => (/^[\w@%+=:,./-]+$/.test(s) ? s : `'${s.replace(/'/g, `'\\''`)}'`);
  return `cd ${q(cwd)} && ${[cmd.bin, ...cmd.args].map(q).join(' ')}`;
}
