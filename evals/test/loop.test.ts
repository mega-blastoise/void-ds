// A7: the release eval gate and the curator brief, over synthetic run records.
import { describe, expect, test } from 'bun:test';
import { curate, renderBrief } from '../src/curate';
import { gate, renderGate } from '../src/gate';
import type { RunRecord } from '../src/run';

function rec(o: { task?: string; condition?: string; clean?: boolean; byRule?: Record<string, number>; missing?: string[]; axe?: string[]; heldout?: boolean; strict?: boolean | null; perKloc?: number } = {}): RunRecord {
  const clean = o.clean ?? true;
  return {
    schema: 1, label: 'x', task: o.task ?? 'r-settings', kind: 'pattern', variant: 'react', heldout: o.heldout ?? false,
    condition: o.condition ?? 't0', agent: 'claude', repeat: 1, startedAt: '2026-12-07T00:00:00Z', wallMs: 1000, exitCode: 0, timedOut: false,
    cost: { inputTokens: 1, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, turns: 1 },
    score: {
      files: [], addedLines: 10, build: { ok: true, errors: [] }, typecheck: { ok: true, errors: 0 },
      check: { errors: clean ? 0 : 1, warnings: 0, perKloc: o.perKloc ?? (clean ? 0 : 50), byRule: o.byRule ?? {} },
      reimplementation: { hits: 0, examples: [] }, a11y: { rendered: true, violations: o.axe?.length ?? 0, ids: o.axe ?? [], consoleErrors: 0 },
      theme: { hits: 0 }, themeRender: o.strict === null ? null : { themes: 6, untokened: 0, examples: [], axe: 0, axeIds: [], errors: [] },
      composition: { used: [], reference: [], jaccard: 1, missing: o.missing ?? [], extra: [], propsChecked: 0, propsInvalid: [] },
      firstPassClean: clean, strictClean: o.strict === undefined ? clean : o.strict,
    },
  } as unknown as RunRecord;
}
const many = (n: number, o: Parameters<typeof rec>[0]) => Array.from({ length: n }, () => rec(o));

describe('eval gate', () => {
  test('passes when nothing regresses beyond tolerance', () => {
    const r = gate([...many(8, {}), ...many(2, { clean: false })], [...many(9, {}), ...many(1, { clean: false })]);
    expect(r.pass).toBe(true);
    expect(r.compared.find((c) => c.metric === 'First-pass clean')).toMatchObject({ baseline: 0.8, candidate: 0.9, regressed: false });
  });

  test('fails on a first-pass drop and on a violations spike; reports cells it could not compare', () => {
    const r = gate([...many(9, {}), rec({ clean: false, perKloc: 10 })], [...many(6, {}), ...many(4, { clean: false, perKloc: 40 }), rec({ condition: 'none' })]);
    expect(r.pass).toBe(false);
    expect(r.compared.filter((c) => c.regressed).map((c) => c.metric)).toEqual(expect.arrayContaining(['First-pass clean', 'Violations / KLOC']));
    expect(r.onlyCandidate).toEqual(['claude · none']);
    const md = renderGate(r, ['baseline', 'v0.2']);
    expect(md).toContain('FAIL');
    expect(md).toContain('✗ regressed');
  });

  test('nothing in common is not a pass; runs without Chrome skip render metrics', () => {
    expect(gate([rec({ condition: 'none' })], [rec({ condition: 't0' })]).pass).toBe(false);
    const r = gate([rec({ strict: null })], [rec({})]);
    expect(r.compared.some((c) => c.metric === 'Strict clean')).toBe(false);
  });
});

describe('curator brief', () => {
  const runs = [
    ...many(3, { task: 'r-delete-confirm', clean: false, byRule: { DESTRUCTIVE_CONFIRM: 1 }, missing: ['AlertDialog'] }),
    rec({ task: 'r-settings', clean: false, byRule: { DESTRUCTIVE_CONFIRM: 1 }, axe: ['label'] }),
    rec({ task: 'secret-heldout-task', clean: false, byRule: { NO_RAW_COLOR: 9 }, heldout: true }),
  ];
  const report = { gaps: [{ key: 'date picker', queries: ['date picker', 'datepicker'], sessions: 4, kind: 'weak' as const, top: 'Popover' }], promote: ['PRIMARY_ONCE'], confusing: [{ component: 'Popover', fetched: 3, imported: 0 }] };

  test('ranks rule, component, gap and steering items with the file to edit', () => {
    const b = curate(runs, report, (t) => (t === 'r-settings' ? 'settings-page' : undefined));
    expect(b.heldoutDropped).toBe(1);
    expect(b.runs).toBe(4);
    const titles = b.items.map((i) => i.title);
    expect(titles.slice(0, 2).join(' ')).toContain('DESTRUCTIVE_CONFIRM'); // the gap (4 sessions) and the rule (2 tasks, 4 runs) lead
    expect(titles).toEqual(expect.arrayContaining(['Knowledge gap: "date picker"', '`Popover` looked up, then not used', 'Promote `PRIMARY_ONCE` into T0 steering', 'Pattern `settings-page`: 1/1 runs not clean']));
    expect(b.items.find((i) => i.kind === 'component')!.edit[0]).toBe('packages/react/src/components/AlertDialog/AlertDialog.meta.ts: intent.useWhen (words agents use for this need), examples');
    expect(b.items.find((i) => i.kind === 'gap')!.edit[0]).toContain('packages/react/src/components/Popover/Popover.meta.ts');
  });

  test('held-out tasks never appear in the brief', () => {
    const md = renderBrief(curate(runs, null), ['results/x']);
    expect(md).not.toContain('secret-heldout-task');
    expect(md).not.toContain('NO_RAW_COLOR');
    expect(md).toContain('1 held-out run(s) excluded');
    expect(md).toContain('Never edit evals/tasks');
  });
});
