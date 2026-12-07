// The run matrix: tasks × conditions × agents × repeats. Without `live` it
// only prints the plan and each command (P6 runs cost money and need the
// owner's OK). With `live` it runs each cell, scores it and appends one JSON
// line per run to results/<label>/runs.jsonl.
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { command, parseCost, shellLine, type Cost, type RunOptions } from './agents';
import { applyCondition, unsupported, type Agent, type Condition } from './conditions';
import { scoreWorkspace, type Score } from './score';
import { EVALS, promptOf, type Task } from './tasks';
import { createWorkspace, EVAL_DIR, removeWorkspace, sealBase } from './workspace';

export interface RunRecord {
  schema: 1;
  label: string;
  task: string;
  kind: Task['kind'];
  variant: Task['variant'];
  heldout: boolean;
  condition: string;
  agent: Agent;
  model?: string;
  repeat: number;
  startedAt: string;
  wallMs: number;
  exitCode: number | null;
  timedOut: boolean;
  cost: Cost;
  score: Score;
  workspace?: string;
}

export interface MatrixOptions extends RunOptions {
  label: string;
  tasks: Task[];
  conditions: Condition[];
  agents: Agent[];
  repeat: number;
  live: boolean;
  timeoutMs: number;
  keep: boolean;
  /** Render in Chrome for the theme metric (default true). */
  browser?: boolean;
  log?: (s: string) => void;
}

export interface Cell { task: Task; condition: Condition; agent: Agent; repeat: number }

export function cells(o: Pick<MatrixOptions, 'tasks' | 'conditions' | 'agents' | 'repeat'>): { run: Cell[]; skipped: { cell: Cell; why: string }[] } {
  const run: Cell[] = [], skipped: { cell: Cell; why: string }[] = [];
  for (const task of o.tasks) for (const condition of o.conditions) for (const agent of o.agents) for (let repeat = 1; repeat <= o.repeat; repeat++) {
    const cell = { task, condition, agent, repeat };
    const why = unsupported(condition, agent);
    if (why) { if (repeat === 1) skipped.push({ cell, why }); } else run.push(cell);
  }
  return { run, skipped };
}

function exec(cmd: { bin: string; args: string[] }, cwd: string, timeoutMs: number): Promise<{ stdout: string; stderr: string; code: number | null; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(cmd.bin, cmd.args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NO_COLOR: '1' } });
    let stdout = '', stderr = '', timedOut = false;
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGTERM'); }, timeoutMs);
    child.on('close', (code) => { clearTimeout(timer); resolve({ stdout, stderr, code, timedOut }); });
    child.on('error', (e) => { clearTimeout(timer); resolve({ stdout, stderr: stderr + String(e), code: null, timedOut }); });
  });
}

export async function runMatrix(o: MatrixOptions): Promise<RunRecord[]> {
  const log = o.log ?? console.log;
  const { run, skipped } = cells(o);
  for (const s of skipped) log(`skip ${s.cell.task.id} × ${s.cell.condition.id} × ${s.cell.agent}: ${s.why}`);
  log(`${o.live ? 'running' : 'dry run:'} ${run.length} run(s) · ${o.tasks.length} task(s) × ${o.conditions.length} condition(s) × ${o.agents.length} agent(s) × ${o.repeat}`);

  const outDir = join(EVALS, 'results', o.label);
  const records: RunRecord[] = [];
  if (o.live) mkdirSync(outDir, { recursive: true });

  for (const [i, cell] of run.entries()) {
    const { task, condition, agent, repeat } = cell;
    const ws = createWorkspace(task);
    applyCondition(ws, condition, agent);
    sealBase(ws);
    const cmd = command(agent, condition, promptOf(task), o);
    const tag = `[${i + 1}/${run.length}] ${task.id} × ${condition.id} × ${agent}${o.repeat > 1 ? ` #${repeat}` : ''}`;
    if (!o.live) {
      log(`${tag}\n  ${shellLine(cmd, ws.dir)}`);
      removeWorkspace(ws);
      continue;
    }
    log(`${tag} …`);
    const startedAt = new Date().toISOString();
    const t0 = performance.now();
    const r = await exec(cmd, ws.dir, o.timeoutMs);
    const wallMs = Math.round(performance.now() - t0);
    writeFileSync(join(ws.dir, EVAL_DIR, 'agent.stdout'), r.stdout);
    writeFileSync(join(ws.dir, EVAL_DIR, 'agent.stderr'), r.stderr);
    const score = await scoreWorkspace(ws, { browser: o.browser !== false });
    writeFileSync(join(ws.dir, EVAL_DIR, 'score.json'), JSON.stringify(score, null, 2));
    const record: RunRecord = {
      schema: 1, label: o.label, task: task.id, kind: task.kind, variant: task.variant, heldout: task.heldout,
      condition: condition.id, agent, ...(o.model ? { model: o.model } : {}), repeat, startedAt, wallMs,
      exitCode: r.code, timedOut: r.timedOut, cost: parseCost(agent, r.stdout), score,
      ...(o.keep ? { workspace: ws.dir } : {}),
    };
    appendFileSync(join(outDir, 'runs.jsonl'), JSON.stringify(record) + '\n');
    records.push(record);
    log(`  ${score.firstPassClean ? 'clean' : 'not clean'} · ${score.check.errors} error(s) · reimpl ${score.reimplementation.hits} · axe ${score.a11y.violations} · jaccard ${score.composition.jaccard} · ${Math.round(wallMs / 1000)}s`);
    if (!o.keep) removeWorkspace(ws);
  }
  return records;
}
