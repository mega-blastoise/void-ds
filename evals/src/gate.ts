// The release eval gate (SPEC-AGENTIC §9 A7, §8.1): a candidate run set must
// not regress against the baseline on any agent × condition both have run.
// Deterministic over recorded runs: it never starts an agent. Rates compare in
// percentage points, counts relative to the baseline with a small absolute
// slack (samples are small: a single run swings them).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rows, type Row } from './report';
import type { RunRecord } from './run';

export interface Metric { key: keyof Row; label: string; better: 'higher' | 'lower'; kind: 'rate' | 'count' }
export const METRICS: Metric[] = [
  { key: 'firstPassClean', label: 'First-pass clean', better: 'higher', kind: 'rate' },
  { key: 'strictClean', label: 'Strict clean', better: 'higher', kind: 'rate' },
  { key: 'builds', label: 'Builds', better: 'higher', kind: 'rate' },
  { key: 'propsValid', label: 'Valid props', better: 'higher', kind: 'rate' },
  { key: 'reimplRate', label: 'Re-implementation', better: 'lower', kind: 'rate' },
  { key: 'violationsPerKloc', label: 'Violations / KLOC', better: 'lower', kind: 'count' },
  { key: 'axe', label: 'axe / run', better: 'lower', kind: 'count' },
  { key: 'themeRender', label: 'Untokened / run', better: 'lower', kind: 'count' },
];

export interface GateOptions {
  /** Allowed drop for rates, in points (default 0.05 = 5 pp). */
  rateTolerance?: number;
  /** Allowed rise for counts, relative (default 0.2 = +20%) … */
  countTolerance?: number;
  /** … plus this much absolute (default 0.5). */
  countSlack?: number;
}

export interface Comparison { cell: string; metric: string; baseline: number; candidate: number; regressed: boolean; runs: [number, number] }
export interface GateResult { pass: boolean; compared: Comparison[]; onlyBaseline: string[]; onlyCandidate: string[] }

export function gate(baseline: RunRecord[], candidate: RunRecord[], o: GateOptions = {}): GateResult {
  const rateTol = o.rateTolerance ?? 0.05, countTol = o.countTolerance ?? 0.2, slack = o.countSlack ?? 0.5;
  const key = (r: Row) => `${r.agent} · ${r.condition}`;
  const base = new Map(rows(baseline).map((r) => [key(r), r])), cand = new Map(rows(candidate).map((r) => [key(r), r]));
  const compared: Comparison[] = [];
  for (const [cell, b] of base) {
    const c = cand.get(cell);
    if (!c) continue;
    for (const m of METRICS) {
      const bv = b[m.key], cv = c[m.key];
      if (typeof bv !== 'number' || typeof cv !== 'number') continue; // e.g. no Chrome in one of the runs
      const regressed = m.kind === 'rate'
        ? (m.better === 'higher' ? cv < bv - rateTol : cv > bv + rateTol)
        : cv > bv * (1 + countTol) + slack;
      compared.push({ cell, metric: m.label, baseline: bv, candidate: cv, regressed, runs: [b.runs, c.runs] });
    }
  }
  return {
    pass: compared.length > 0 && !compared.some((x) => x.regressed),
    compared,
    onlyBaseline: [...base.keys()].filter((k) => !cand.has(k)),
    onlyCandidate: [...cand.keys()].filter((k) => !base.has(k)),
  };
}

const fmt = (v: number, rate: boolean) => (rate ? `${Math.round(v * 100)}%` : v.toFixed(2));

export function renderGate(r: GateResult, labels: [string, string]): string {
  const out = [`# Eval gate: ${labels[1]} vs ${labels[0]}: ${r.pass ? 'PASS' : 'FAIL'}`, ''];
  if (!r.compared.length) out.push('No agent × condition was run in both sets, so nothing could be compared. Run the candidate with the baseline\'s conditions and agents.');
  else {
    out.push('| Agent · condition | Metric | Baseline | Candidate | |', '|---|---|---|---|---|');
    for (const c of r.compared) {
      const rate = METRICS.find((m) => m.label === c.metric)!.kind === 'rate';
      out.push(`| ${c.cell} (n=${c.runs[0]}→${c.runs[1]}) | ${c.metric} | ${fmt(c.baseline, rate)} | ${fmt(c.candidate, rate)} | ${c.regressed ? '✗ regressed' : '✓'} |`);
    }
  }
  if (r.onlyBaseline.length) out.push('', `Not in the candidate (not compared): ${r.onlyBaseline.join(', ')}.`);
  if (r.onlyCandidate.length) out.push('', `New in the candidate (no baseline yet): ${r.onlyCandidate.join(', ')}.`);
  return out.join('\n') + '\n';
}

export function readRuns(dir: string): RunRecord[] | null {
  const f = join(dir, 'runs.jsonl');
  if (!existsSync(f)) return null;
  return readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as RunRecord);
}
