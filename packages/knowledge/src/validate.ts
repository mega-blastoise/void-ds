// Cross-reference validation for knowledge v2 (SPEC-AGENTIC §3, check:manifest v2).
// Pure: takes everything it checks as input, returns human-readable errors.
import type { ContentGuide, Decision, Pattern, Rule } from './types';

/** The v2 slice of a manifest component (see @void-ds/react ComponentMeta). */
export interface ManifestComponent {
  name: string;
  intent?: { purpose?: string; useWhen?: string[]; avoidWhen?: { when: string; use: string }[]; alternatives?: string[] };
  composition?: { requires?: string[]; commonWith?: string[]; slots?: Record<string, { accepts: string[] }> };
  examples?: string[];
  antiPatterns?: { id: string; rule?: string }[];
  deprecated?: { replacedBy: string };
}

export interface KnowledgeInputs {
  rules: Rule[];
  patterns: Pattern[];
  decisions: Decision[];
  content: ContentGuide[];
  components: ManifestComponent[];
  /** Names exported by @void-ds/react. */
  exports: Set<string>;
  /** Demo ids ("file/Export") defined in apps/docs/src/demos. */
  demos: Set<string>;
}

export function validateKnowledge(k: KnowledgeInputs): string[] {
  const errors: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const ruleIds = new Set(k.rules.map((r) => r.id));
  const activeRuleIds = new Set(k.rules.filter((r) => !r.deprecated).map((r) => r.id));
  const comps = new Set(k.components.map((c) => c.name));
  const patternIds = new Set(k.patterns.map((p) => p.id));
  const decisionIds = new Set(k.decisions.map((d) => d.id));
  const exported = (n: string) => k.exports.has(n);

  // ── rules ──
  const seen = new Set<string>();
  for (const r of k.rules) {
    const at = `rule ${r.id}`;
    if (seen.has(r.id)) err(at, 'duplicate id');
    seen.add(r.id);
    if (!/^[A-Z][A-Z0-9_]+$/.test(r.id)) err(at, 'id must be UPPER_SNAKE');
    if (!r.checks.length) err(at, 'needs at least one check (use { kind: "judgement" } if it cannot be automated)');
    if (!r.rationale) err(at, 'needs a rationale');
    if (!r.deprecated && !r.examples.length) err(at, 'needs at least one bad/good example');
    for (const d of r.decisions ?? []) if (!decisionIds.has(d)) err(at, `unknown decision ${d}`);
  }
  const ranks = k.rules.filter((r) => r.steering !== undefined).map((r) => r.steering);
  if (new Set(ranks).size !== ranks.length) err('rules', 'steering ranks must be unique');

  // ── components (manifest v2) ──
  for (const c of k.components) {
    const at = `component ${c.name}`;
    if (!c.intent?.purpose) err(at, 'intent.purpose is required');
    if (!c.intent?.useWhen?.length) err(at, 'intent.useWhen needs at least one entry');
    if (!c.examples?.length) err(at, 'examples needs at least one demo id');
    for (const ex of c.examples ?? []) if (!k.demos.has(ex)) err(at, `example "${ex}" is not a demo in apps/docs/src/demos`);
    for (const a of c.intent?.avoidWhen ?? []) if (!comps.has(a.use) && !patternIds.has(a.use)) err(at, `avoidWhen.use "${a.use}" is not a component or pattern`);
    for (const a of c.intent?.alternatives ?? []) if (!comps.has(a)) err(at, `alternative "${a}" is not a component`);
    for (const n of [...(c.composition?.requires ?? []), ...(c.composition?.commonWith ?? []), ...Object.values(c.composition?.slots ?? {}).flatMap((s) => s.accepts)])
      if (!exported(n)) err(at, `composition names "${n}", which @void-ds/react does not export`);
    for (const ap of c.antiPatterns ?? []) if (ap.rule && !ruleIds.has(ap.rule)) err(at, `antiPattern ${ap.id} cites unknown rule ${ap.rule}`);
    if (c.deprecated && !comps.has(c.deprecated.replacedBy)) err(at, `deprecated.replacedBy "${c.deprecated.replacedBy}" is not a component`);
  }

  // ── patterns ──
  for (const p of k.patterns) {
    const at = `pattern ${p.id || p.file}`;
    if (!p.id || !p.file.endsWith(`/${p.id}.md`)) err(at, 'id must match the file name');
    if (!p.title || !p.intent) err(at, 'needs title and intent');
    if (!p.components.length) err(at, 'needs components');
    for (const n of p.components) if (!exported(n)) err(at, `component "${n}" is not exported by @void-ds/react`);
    for (const r of p.rules) if (!activeRuleIds.has(r)) err(at, `unknown or deprecated rule ${r}`);
    if (!k.demos.has(p.demo)) err(at, `demo "${p.demo}" is not defined in apps/docs/src/demos`);
    if (!p.body.includes('```demo\n' + p.demo)) err(at, `body must show its demo (\`\`\`demo ${p.demo})`);
  }

  // ── decisions / content ──
  for (const d of k.decisions) {
    const at = `decision ${d.id}`;
    if (!/^\d{4}$/.test(d.id) || !d.slug.startsWith(d.id + '-')) err(at, 'id must be 4 digits and prefix the file name');
    if (!['accepted', 'superseded', 'proposed'].includes(d.status)) err(at, `bad status ${d.status}`);
    for (const r of d.rules) if (!ruleIds.has(r)) err(at, `unknown rule ${r}`);
    for (const h of ['## Context', '## Decision', '## Consequences']) if (!d.body.includes(h)) err(at, `missing "${h}"`);
  }
  for (const g of k.content) for (const r of g.rules) if (!ruleIds.has(r)) err(`content ${g.id}`, `unknown rule ${r}`);
  return errors;
}
