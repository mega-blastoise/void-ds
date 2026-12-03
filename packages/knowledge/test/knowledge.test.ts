import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { loadContent, loadDecisions, loadPatterns, parseFrontmatter, RULES, validateKnowledge, type KnowledgeInputs } from '../src';
import { docsDemos } from '../src/inputs';

const repo = join(import.meta.dir, '../../..');
const manifest = await Bun.file(join(repo, 'packages/react/dist/void.manifest.json')).json();
const base = async (): Promise<KnowledgeInputs> => ({
  rules: structuredClone(RULES), patterns: loadPatterns(), decisions: loadDecisions(), content: loadContent(),
  components: structuredClone(manifest.components), exports: new Set(Object.keys(await import('@void-ds/react'))), demos: await docsDemos(),
});

describe('frontmatter', () => {
  test('lists, quotes and quoted commas', () => {
    const { meta, body } = parseFrontmatter('---\nid: "0001"\nrules: [A, B]\ngaps: [No Table, "a, b"]\n---\nhi\n');
    expect(meta).toEqual({ id: '0001', rules: ['A', 'B'], gaps: ['No Table', 'a, b'] });
    expect(body).toBe('hi\n');
  });
});

describe('knowledge v2', () => {
  test('the authored knowledge is valid', async () => {
    expect(validateKnowledge(await base())).toEqual([]);
  });

  test('the 15 v0 rule IDs survive', () => {
    const ids = new Set(RULES.map((r) => r.id));
    for (const id of ['LOAD_CSS_ONCE', 'NO_RAW_COLOR', 'USE_TONE_NOT_COLOR', 'OVERRIDE_VIA_COMP_VAR', 'OVERRIDE_SYS_NOT_REF', 'NO_PRIVATE_VARS', 'NO_IMPORTANT',
      'THEME_VIA_ATTRIBUTES', 'THEME_SCRIPT', 'PORTAL_SCOPE', 'FIELD_WIRING', 'ICON_BUTTON_LABEL', 'PRIMARY_ONCE', 'DESTRUCTIVE_CONFIRM', 'CONTRAST_GATE']) expect(ids.has(id)).toBe(true);
  });

  // Each mutation must produce exactly the error class it targets.
  const cases: [string, (k: KnowledgeInputs) => void, RegExp][] = [
    ['missing purpose', (k) => { delete (k.components[0]!.intent as any).purpose; }, /intent\.purpose is required/],
    ['unknown example', (k) => { k.components[0]!.examples = ['nope/Nope']; }, /not a demo/],
    ['bad avoidWhen', (k) => { k.components[0]!.intent!.avoidWhen = [{ when: 'x', use: 'Carousel' }]; }, /not a component or pattern/],
    ['bad alternative', (k) => { k.components[0]!.intent!.alternatives = ['Carousel']; }, /alternative "Carousel"/],
    ['unexported composition', (k) => { k.components[0]!.composition = { requires: ['NotAThing'] }; }, /does not export/],
    ['antiPattern rule', (k) => { k.components[0]!.antiPatterns = [{ id: 'x', rule: 'NOPE' }]; }, /unknown rule NOPE/],
    ['duplicate rule id', (k) => { k.rules.push({ ...k.rules[0]! }); }, /duplicate id/],
    ['rule without checks', (k) => { k.rules[0]!.checks = []; }, /at least one check/],
    ['steering collision', (k) => { k.rules[1]!.steering = k.rules[0]!.steering; }, /steering ranks must be unique/],
    ['pattern unknown rule', (k) => { k.patterns[0]!.rules.push('NOPE'); }, /unknown or deprecated rule NOPE/],
    ['pattern deprecated rule', (k) => { k.patterns[0]!.rules.push('ONE_PRIMARY_PER_VIEW'); }, /deprecated rule/],
    ['pattern unknown component', (k) => { k.patterns[0]!.components.push('Carousel'); }, /not exported/],
    ['pattern missing demo', (k) => { k.patterns[0]!.demo = 'patterns/Nope'; }, /not defined in apps\/docs/],
    ['decision missing section', (k) => { k.decisions[0]!.body = '## Context\n'; }, /missing "## Decision"/],
    ['content unknown rule', (k) => { k.content[0]!.rules.push('NOPE'); }, /content voice: unknown rule NOPE/],
  ];
  for (const [name, mutate, expected] of cases) {
    test(`catches: ${name}`, async () => {
      const k = await base();
      mutate(k);
      const errors = validateKnowledge(k);
      expect(errors.some((e) => expected.test(e))).toBe(true);
    });
  }
});
