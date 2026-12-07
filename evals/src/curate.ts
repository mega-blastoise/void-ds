// The curator brief (SPEC-AGENTIC §8.3 void-curator): turn the knowledge-gap
// backlog (`void-ds report --format json`) and eval failures into a ranked
// list of draft knowledge changes, each pointing at the file to edit. The
// void-curator agent works from this brief; a person edits and merges.
//
// Held-out tasks never reach the curator (§10 "eval overfitting"): their runs
// are dropped before anything is read, and no task prompt is ever printed.
import type { RunRecord } from './run';

export interface AgentReport {
  gaps?: { key: string; queries: string[]; sessions: number; kind: 'miss' | 'weak'; top: string | null }[];
  promote?: string[];
  confusing?: { component: string; fetched: number; imported: number }[];
  unknown?: { name: string; count: number }[];
}

export interface Item { score: number; kind: string; title: string; evidence: string[]; edit: string[] }
export interface Brief { items: Item[]; runs: number; heldoutDropped: number; failingTasks: number }

const meta = (c: string) => `packages/react/src/components/${c}/${c}.meta.ts`;
const PATTERN = (id: string) => `packages/knowledge/patterns/${id}.md`;
const RULES = 'packages/knowledge/src/rules.ts';

export function curate(all: RunRecord[], report: AgentReport | null, patternOf: (task: string) => string | undefined = () => undefined): Brief {
  const records = all.filter((r) => !r.heldout);
  const items: Item[] = [];

  // ── eval failures, grouped by what failed ──
  const failing = records.filter((r) => !r.score.firstPassClean);
  const byRule = new Map<string, { runs: number; tasks: Set<string> }>();
  const missing = new Map<string, Set<string>>(), reimpl = new Map<string, Set<string>>(), axe = new Map<string, Set<string>>(), badProps = new Map<string, Set<string>>();
  const add = (m: Map<string, Set<string>>, k: string, task: string) => m.set(k, (m.get(k) ?? new Set()).add(task));
  for (const r of failing) {
    for (const [id, n] of Object.entries(r.score.check.byRule)) if (n > 0) {
      const x = byRule.get(id) ?? { runs: 0, tasks: new Set() };
      x.runs++; x.tasks.add(r.task); byRule.set(id, x);
    }
    for (const c of r.score.composition.missing) add(missing, c, r.task);
    for (const e of r.score.reimplementation.examples) add(reimpl, e.replace(/\s+/g, ' ').slice(0, 60), r.task);
    for (const id of r.score.a11y.ids) add(axe, id, r.task);
    for (const p of r.score.composition.propsInvalid) add(badProps, p.split(/[ :]/)[0]!, r.task);
  }
  for (const [id, x] of byRule) items.push({
    score: x.tasks.size * 3 + x.runs, kind: 'rule', title: `Agents break \`${id}\``,
    evidence: [`${x.runs} failing run(s) across ${x.tasks.size} task(s): ${[...x.tasks].join(', ')}`],
    edit: [`${RULES}: sharpen the \`${id}\` text, fix and examples; consider a steering rank`],
  });
  for (const [c, ts] of missing) items.push({
    score: ts.size * 3, kind: 'component', title: `\`${c}\` is in the reference but agents don't reach for it`,
    evidence: [`missing from ${ts.size} task(s): ${[...ts].join(', ')}`],
    edit: [`${meta(c)}: intent.useWhen (words agents use for this need), examples`],
  });
  for (const [ex, ts] of reimpl) items.push({
    score: ts.size * 2, kind: 'reimplementation', title: `Re-implemented instead of imported: ${ex}`,
    evidence: [`${ts.size} task(s): ${[...ts].join(', ')}`],
    edit: ['The matching component meta: intent.useWhen and an anti-pattern; or a pattern recipe that shows it'],
  });
  for (const [id, ts] of axe) items.push({
    score: ts.size * 2, kind: 'a11y', title: `axe \`${id}\` in agent output`,
    evidence: [`${ts.size} task(s): ${[...ts].join(', ')}`],
    edit: ['The pattern or component whose recipe the tasks follow: show the accessible version; packages/knowledge/content for copy rules'],
  });
  for (const [c, ts] of badProps) items.push({
    score: ts.size * 2, kind: 'props', title: `Invalid props on \`${c}\``,
    evidence: [`${ts.size} task(s): ${[...ts].join(', ')}`],
    edit: [`${meta(c)}: examples and do/don't that show the real prop names`],
  });
  // Patterns whose tasks fail most.
  const byPattern = new Map<string, { fail: number; runs: number }>();
  for (const r of records) {
    const t = patternOf(r.task);
    if (!t) continue;
    const x = byPattern.get(t) ?? { fail: 0, runs: 0 };
    x.runs++; if (!r.score.firstPassClean) x.fail++;
    byPattern.set(t, x);
  }
  for (const [p, x] of byPattern) if (x.fail) items.push({
    score: x.fail * 2, kind: 'pattern', title: `Pattern \`${p}\`: ${x.fail}/${x.runs} runs not clean`,
    evidence: [], edit: [`${PATTERN(p)}: the recipe and its guidance`],
  });

  // ── production signals from the agent log ──
  for (const g of report?.gaps ?? []) items.push({
    score: g.sessions * 4, kind: 'gap', title: `Knowledge gap: "${g.queries[0]}"`,
    evidence: [`${g.sessions} session(s) searched this${g.queries.length > 1 ? ` (also ${g.queries.slice(1).map((q) => `"${q}"`).join(', ')})` : ''}; ${g.kind === 'miss' ? 'no hits' : `best hit ${g.top ?? 'weak'}`}`],
    edit: g.kind === 'miss'
      ? ['If Void covers it: a pattern in packages/knowledge/patterns, or useWhen words on the component that does it', 'If not: packages/knowledge/content (what to say instead) and a gap note; new components need an RFC']
      : [`${g.top && /^[A-Z]/.test(g.top) ? meta(g.top) : 'The right component meta'}: intent.useWhen / avoidWhen so search ranks the right answer`],
  });
  for (const c of report?.confusing ?? []) items.push({
    score: (c.fetched - c.imported) * 3, kind: 'confusing', title: `\`${c.component}\` looked up, then not used`,
    evidence: [`fetched in ${c.fetched} session(s), imported in ${c.imported}`],
    edit: [`${meta(c.component)}: intent.avoidWhen naming what agents wanted instead, and a clearer purpose`],
  });
  for (const id of report?.promote ?? []) items.push({
    score: 6, kind: 'steering', title: `Promote \`${id}\` into T0 steering`,
    evidence: ['often broken in real sessions, not in the steering block'], edit: [`${RULES}: give \`${id}\` a steering rank; then bun run docs:design`],
  });
  for (const u of report?.unknown ?? []) items.push({
    score: u.count, kind: 'unknown', title: `Asked for \`${u.name}\`, which doesn't exist`,
    evidence: [`${u.count} lookup(s)`], edit: ['A synonym in the closest component\'s useWhen, or content guidance on what to use instead'],
  });

  items.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return { items, runs: records.length, heldoutDropped: all.length - records.length, failingTasks: new Set(failing.map((r) => r.task)).size };
}

export function renderBrief(b: Brief, sources: string[]): string {
  const out = [
    '# Curator brief',
    '',
    `From ${sources.join(', ') || 'nothing'}: ${b.runs} eval run(s), ${b.failingTasks} task(s) not clean; ${b.heldoutDropped} held-out run(s) excluded.`,
    '',
    'Each item is a candidate **draft** knowledge change. Pick the top few, write them on a branch, run every gate, and leave the PR for a person to edit and merge. Never edit evals/tasks to make a score better.',
  ];
  if (!b.items.length) out.push('', 'Nothing to curate: no failing runs and no gaps.');
  b.items.slice(0, 25).forEach((it, i) => {
    out.push('', `## ${i + 1}. ${it.title}`, `_${it.kind}, score ${it.score}_`);
    for (const e of it.evidence) out.push(`- Evidence: ${e}`);
    for (const e of it.edit) out.push(`- Edit: ${e}`);
  });
  return out.join('\n') + '\n';
}
