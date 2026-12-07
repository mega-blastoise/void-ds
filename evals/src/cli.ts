// bun run eval <command> (SPEC-AGENTIC §8.1, phase A1)
//
//   bun run eval list [--tasks smoke|all|heldout|public|id,…]
//   bun run eval [run] --condition none,t0 --agent claude [--tasks smoke] [--repeat 1] [--model …] [--live]
//   bun run eval prepare <task> --condition t0-mcp --agent claude      a workspace to inspect, plus its command
//   bun run eval score <workspace> --task <id>                          score any workspace (rescoring, debugging)
//   bun run eval selftest [--tasks all]                                 every reference scores clean, every fixture doesn't
//   bun run eval report <label>[,<label>…]                              results/<label>/runs.jsonl → report.md
//
// Scoring renders each solution in every brand × mode in local Chrome (the
// render half of theme robustness); --no-browser skips that.
//
// `run` is a dry run unless --live is passed: it prints each command and
// starts nothing. Live runs spend model tokens; start them only with the
// owner's OK.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { command, shellLine } from './agents';
import { AGENTS, applyCondition, conditionById, CONDITIONS, type Agent } from './conditions';
import { renderReport } from './report';
import { runMatrix, type RunRecord } from './run';
import { findChrome } from '@void-ds/mcp/preview';
import { scoreReference, scoreWorkspace } from './score';
import { EVALS, loadTasks, promptOf, selectTasks } from './tasks';
import { createWorkspace, removeWorkspace, sealBase } from './workspace';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    condition: { type: 'string' }, agent: { type: 'string' }, tasks: { type: 'string' }, task: { type: 'string' },
    repeat: { type: 'string', default: '1' }, model: { type: 'string' }, 'max-budget-usd': { type: 'string' },
    timeout: { type: 'string', default: '900' }, label: { type: 'string' }, live: { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false }, 'no-browser': { type: 'boolean', default: false }, json: { type: 'boolean', default: false }, help: { type: 'boolean', short: 'h' },
  },
});

const COMMANDS = ['list', 'run', 'prepare', 'score', 'selftest', 'report'];
const [first, ...rest] = positionals;
const cmd = first && COMMANDS.includes(first) ? first : 'run';
const args = first && COMMANDS.includes(first) ? rest : positionals;
const scoreOpts = () => ({ browser: !values['no-browser'] });
const csv = (s: string | undefined) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

function agentsOf(s: string | undefined): Agent[] {
  const a = csv(s);
  for (const x of a) if (!AGENTS.includes(x as Agent)) throw new Error(`--agent ${x}: expected ${AGENTS.join(', ')}`);
  return a.length ? (a as Agent[]) : ['claude'];
}

async function main(): Promise<number> {
  if (values.help) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(0, 16).map((l) => l.slice(3)).join('\n')); return 0; }
  const all = loadTasks();

  if (cmd === 'list') {
    const ts = selectTasks(all, values.tasks ?? 'all');
    for (const t of ts) console.log(`${t.id.padEnd(28)} ${t.variant.padEnd(8)} ${t.kind.padEnd(9)} ${(t.pattern ?? '').padEnd(24)} ${t.smoke ? 'smoke ' : ''}${t.heldout ? 'heldout' : ''}`);
    console.log(`\n${ts.length} task(s) · conditions: ${CONDITIONS.map((c) => c.id).join(', ')} · agents: ${AGENTS.join(', ')}`);
    return 0;
  }

  if (cmd === 'run') {
    if (!values.condition) { console.error('--condition is required (comma list): ' + CONDITIONS.map((c) => c.id).join(', ')); return 1; }
    const conditions = csv(values.condition).map(conditionById);
    const label = values.label ?? `${new Date().toISOString().slice(0, 10)}-${conditions.map((c) => c.id).join('+')}`;
    const budget = values['max-budget-usd'] ? Number(values['max-budget-usd']) : undefined;
    await runMatrix({
      label, tasks: selectTasks(all, values.tasks ?? 'smoke'), conditions, agents: agentsOf(values.agent),
      repeat: Math.max(1, Number(values.repeat)), live: !!values.live, browser: !values['no-browser'], timeoutMs: Number(values.timeout) * 1000, keep: !!values.keep,
      ...(values.model ? { model: values.model } : {}), ...(budget ? { maxBudgetUsd: budget } : {}),
    });
    if (!values.live) console.log('\nDry run: nothing was started. Add --live to run these (it spends model tokens).');
    else console.log(`\nResults: ${join('evals/results', label, 'runs.jsonl')} · report: bun run eval report ${label}`);
    return 0;
  }

  if (cmd === 'prepare') {
    const task = selectTasks(all, args[0] ?? values.task ?? '')[0];
    if (!task || !values.condition) { console.error('usage: eval prepare <task> --condition <id> --agent <claude|codex>'); return 1; }
    const condition = conditionById(values.condition);
    const agent = agentsOf(values.agent)[0]!;
    const ws = createWorkspace(task);
    applyCondition(ws, condition, agent);
    sealBase(ws);
    console.log(`${ws.dir}\n\n${shellLine(command(agent, condition, promptOf(task), values.model ? { model: values.model } : {}), ws.dir)}\n\nThen: bun run eval score ${ws.dir} --task ${task.id}`);
    return 0;
  }

  if (cmd === 'score') {
    const dir = args[0] && resolve(args[0]);
    const task = all.find((t) => t.id === values.task);
    if (!dir || !existsSync(dir) || !task) { console.error('usage: eval score <workspace> --task <id>'); return 1; }
    console.log(JSON.stringify(await scoreWorkspace({ dir, task }, scoreOpts()), null, 2));
    return 0;
  }

  if (cmd === 'selftest') {
    const ts = selectTasks(all, values.tasks ?? 'all');
    let failed = 0;
    for (const task of ts) {
      const ws = createWorkspace(task);
      sealBase(ws);
      const untouched = await scoreWorkspace(ws, scoreOpts());
      const ref = await scoreReference(ws, scoreOpts());
      const problems = [
        ...(untouched.firstPassClean ? ['untouched fixture scored clean'] : []),
        ...(!ref.firstPassClean ? ['reference is not first-pass clean'] : []),
        ...(!ref.build.ok ? [`build: ${ref.build.errors[0]}`] : []),
        ...(ref.typecheck && !ref.typecheck.ok ? [`typecheck: ${ref.typecheck.first}`] : []),
        ...(ref.check.errors || ref.check.warnings ? [`check: ${JSON.stringify(ref.check.byRule)}`] : []),
        ...(ref.reimplementation.hits ? [`re-implementation: ${ref.reimplementation.examples.join('; ')}`] : []),
        ...(!ref.a11y.rendered || ref.a11y.error ? [`render: ${ref.a11y.error}`] : []),
        ...(ref.a11y.violations ? [`axe: ${ref.a11y.ids.join(', ')}`] : []),
        ...(ref.a11y.consoleErrors ? [`${ref.a11y.consoleErrors} console error(s) while rendering`] : []),
        ...(ref.composition.jaccard !== 1 ? [`jaccard ${ref.composition.jaccard}`] : []),
        ...(ref.composition.propsInvalid.length ? [`invalid props: ${ref.composition.propsInvalid.join(', ')}`] : []),
        ...(ref.themeRender && ref.themeRender.untokened ? [`untokened colours: ${ref.themeRender.examples.join('; ')}`] : []),
        ...(ref.themeRender && ref.themeRender.axe ? [`axe in Chrome: ${ref.themeRender.axeIds.join(', ')}`] : []),
        ...(ref.themeRender && ref.themeRender.errors.length ? [`Chrome: ${ref.themeRender.errors.join('; ')}`] : []),
      ];
      if (problems.length) failed++;
      console.log(`${problems.length ? '✗' : '✓'} ${task.id}${problems.length ? `\n    ${problems.join('\n    ')}` : ''}`);
      if (problems.length && values.keep) console.log(`    workspace: ${ws.dir}`); else removeWorkspace(ws);
    }
    console.log(`\n${ts.length - failed}/${ts.length} reference(s) clean${findChrome() ? ' (including every brand × mode in Chrome)' : ' (no Chrome found: the render checks were skipped)'}`);
    return failed ? 1 : 0;
  }

  if (cmd === 'report') {
    const labels = csv(args[0]);
    if (!labels.length) { console.error('usage: eval report <label>[,<label>…]'); return 1; }
    const records: RunRecord[] = labels.flatMap((l) => readFileSync(join(EVALS, 'results', l, 'runs.jsonl'), 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x) as RunRecord));
    const md = renderReport(records, `Void DS eval: ${labels.join(' + ')}`);
    const out = join(EVALS, 'results', labels[0]!, 'report.md');
    writeFileSync(out, md);
    console.log(md);
    console.error(`wrote ${out}`);
    return 0;
  }
  return 1;
}

main().then((code) => process.exit(code), (e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
