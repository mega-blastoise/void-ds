// Bad/good fixtures for every rule (SPEC-AGENTIC §9 A2 exit), the ESLint adapter,
// project-wide rules, autofix, and the contract with @void-ds/knowledge.
import { describe, expect, test } from 'bun:test';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RULES } from '@void-ds/knowledge';
import { Linter } from 'eslint';
import { applyFixes, checkCss, checkProject, checkSource, formatSarif } from '../src/check';
import { CSS_PLUGINS } from '../src/css/plugins';
import { CSS_RULE_IDS } from '../src/css/config';
import plugin from '../src/eslint';
import { JSX_RULES } from '../src/jsx/rules';

const IMPORTS = `import { Button, IconButton, Badge, Stack, Input, Field, Label, Choice, ChoiceLabel, Checkbox, Switch, Select, SelectTrigger, DialogContent, DialogTitle, AlertDialogContent, AlertDialogTitle, DropdownMenuItem, VisuallyHidden, TrashIcon } from '@void-ds/react';\n`;
const jsx = (body: string) => `${IMPORTS}export function View() { return (<div>${body}</div>); }\n`;
const rulesIn = async (code: string, file = 'view.tsx') => (await checkSource(code, file)).map((d) => d.rule);

/** [rule ID, bad snippet(s), good snippet(s)] — JSX bodies unless the snippet is a whole file. */
const JSX_CASES: [string, string[], string[]][] = [
  ['IMPORT_NOT_REIMPLEMENT',
    ['<button onClick={save}>Save</button>', '<input type="checkbox" />', '<div role="tablist" />', '<span className="void-badge">New</span>', '<label>Name</label>', '<table><tbody /></table>'],
    ['<Button onClick={save}>Save</Button>', '<input type="hidden" name="id" />', '<details><summary>More</summary></details>', '<a href="/x">x</a>', '<Table aria-label="x"><TableBody /></Table>']],
  ['NO_RAW_COLOR',
    ["<p style={{ color: '#55585f' }}>x</p>", "<p style={{ background: 'rgb(0 0 0)' }}>x</p>", '<p className="text-red-500">x</p>', "<p style={{ borderColor: dark ? 'white' : 'var(--void-sys-color-border)' }}>x</p>"],
    ["<p style={{ color: 'var(--void-sys-color-text-muted)' }}>x</p>", "<p style={{ transition: 'color 120ms' }}>x</p>", '<p className="text-sm">x</p>']],
  ['KNOWN_TOKENS',
    ["<p style={{ color: 'var(--void-color-primary)' }}>x</p>", "<Button style={{ '--void-buton-bg': 'var(--void-sys-color-accent)' }}>Save</Button>"],
    ["<p style={{ color: 'var(--void-sys-color-accent)' }}>x</p>", "<Button style={{ '--void-button-bg': 'var(--void-sys-color-accent)' }}>Save</Button>", "<code>{'--void-made-up-in-prose'}</code>"]],
  ['MANIFEST_PROPS',
    ['<Button variant="primary">Save</Button>', '<Stack gap={5} />', '<Badge tone="error">Failed</Badge>'],
    ['<Button variant="secondary">Save</Button>', '<Stack gap={3} />', '<Badge tone="danger">Failed</Badge>', '<Button variant={v}>Save</Button>']],
  ['USE_TONE_NOT_COLOR',
    ["<Badge style={{ background: 'var(--void-sys-color-success)' }}>Live</Badge>", "<span style={{ color: 'var(--void-sys-color-danger)' }}>Failed</span>"],
    ['<Badge tone="success">Live</Badge>', '<span data-tone="danger">Failed</span>']],
  ['TOKEN_ROLE_MATCH',
    ["<p style={{ color: 'var(--void-sys-color-surface-2)' }}>x</p>", "<div style={{ background: 'var(--void-sys-color-text)' }} />", "<p style={{ color: 'var(--void-sys-color-hairline)' }}>x</p>"],
    ["<p style={{ color: 'var(--void-sys-color-text-muted)' }}>x</p>", "<div style={{ background: 'var(--void-sys-color-surface-1)' }} />", "<hr style={{ background: 'var(--void-sys-color-border)' }} />", "<p style={{ color: 'var(--void-sys-color-accent)' }}>x</p>"]],
  ['NO_RAW_SPACING',
    ['<div style={{ gap: 12 }} />', "<div style={{ padding: '1rem 2rem' }} />", '<div className="p-[10px]" />'],
    ['<Stack gap={3} />', "<div style={{ padding: 'var(--void-sys-space-4)' }} />", '<div style={{ margin: 0, gap: 1 }} />', "<div style={{ marginInlineStart: '0.4em' }} />"]],
  ['FIELD_WIRING',
    ['<Input />', '<Checkbox />', '<Select><SelectTrigger /></Select>'],
    ['<Field><Label>Name</Label><Input /></Field>', '<Input aria-label="Search" />', '<Choice><Checkbox /><ChoiceLabel>Email me</ChoiceLabel></Choice>', '<MyField><Input /></MyField>']],
  ['ICON_BUTTON_LABEL',
    ['<IconButton><TrashIcon /></IconButton>', '<Button><TrashIcon /></Button>', '<Button iconOnly><TrashIcon /></Button>'],
    ['<IconButton aria-label="Delete"><TrashIcon /></IconButton>', '<Button><TrashIcon />Delete</Button>']],
  ['DIALOG_HAS_TITLE',
    ['<DialogContent><p>Saved</p></DialogContent>', '<AlertDialogContent><p>Sure?</p></AlertDialogContent>'],
    ['<DialogContent><DialogTitle>Saved</DialogTitle></DialogContent>', '<DialogContent><VisuallyHidden><DialogTitle>Menu</DialogTitle></VisuallyHidden></DialogContent>', '<DialogContent>{children}</DialogContent>']],
  ['LABEL_VERB_FIRST',
    ['<Button>OK</Button>', '<Button variant="secondary">Save Changes</Button>', '<DropdownMenuItem>Submit</DropdownMenuItem>'],
    ['<Button>Save changes</Button>', '<Button variant="secondary">Sign in with Google</Button>', '<Button>{label}</Button>']],
  ['PRIMARY_ONCE',
    ['<Button>Save</Button><Button>Publish</Button>'],
    ['<Button variant="secondary">Save draft</Button><Button>Publish</Button>', '{editing ? <Button>Save</Button> : <Button>Edit</Button>}', '<Button>Save</Button><DialogContent><DialogTitle>x</DialogTitle><Button>Confirm</Button></DialogContent>']],
  ['NO_PRIVATE_VARS',
    ["<Button style={{ '--_void-button-bg': 'red' }}>Save</Button>"],
    ["<Button style={{ '--void-button-bg': 'var(--void-sys-color-danger)' }}>Save</Button>", "<pre>{'--_void-button-bg is private'}</pre>"]],
];

describe('JSX rules: bad fixtures are caught, good fixtures are clean', () => {
  for (const [id, bad, good] of JSX_CASES) {
    for (const b of bad) test(`${id} ✗ ${b.slice(0, 60)}`, async () => expect(await rulesIn(jsx(b))).toContain(id));
    for (const g of good) test(`${id} ✓ ${g.slice(0, 60)}`, async () => expect(await rulesIn(jsx(g))).not.toContain(id));
  }
  test('every JSX rule has fixtures', () => {
    const covered = new Set(JSX_CASES.map(([id]) => id));
    for (const r of Object.values(JSX_RULES)) if (r.meta.docs.voidRule !== 'LOAD_CSS_ONCE') expect(covered).toContain(r.meta.docs.voidRule);
  });
  test('LOAD_CSS_ONCE ✗ component CSS next to the full stylesheet', async () => {
    expect(await rulesIn(`import '@void-ds/css';\nimport '@void-ds/css/components/button.css';\n`)).toContain('LOAD_CSS_ONCE');
    expect(await rulesIn(`import '@void-ds/css';\n`)).not.toContain('LOAD_CSS_ONCE');
  });
  test('only names imported from @void-ds/react count (a local Button is not Void)', async () => {
    expect(await rulesIn(`function Button(p) { return null }\nexport const X = () => <Button variant="primary" />;\n`)).not.toContain('MANIFEST_PROPS');
    expect(await rulesIn(`import { Button as B } from '@void-ds/react';\nexport const X = () => <B variant="primary" />;\n`)).toContain('MANIFEST_PROPS');
    expect((await checkSource('export const X = () => <Button variant="primary" />;', 'x.tsx', { assumeVoid: true })).map((d) => d.rule)).toContain('MANIFEST_PROPS');
  });
  test('eslint-disable comments silence a void/* rule', async () => {
    expect(await rulesIn(jsx("{/* eslint-disable-next-line void/no-raw-color */}\n<p style={{ color: '#fff' }}>x</p>"))).not.toContain('NO_RAW_COLOR');
    expect(await rulesIn(`/* eslint-disable void/one-primary-per-view -- specimen */\n${jsx('<Button>A</Button><Button>B</Button>')}`)).not.toContain('PRIMARY_ONCE');
  });
  test('a syntax error is reported, not thrown', async () => {
    expect(await rulesIn('export const X = () => <div>;')).toEqual(['PARSE']);
  });
});

const CSS_CASES: [string, string[], string[]][] = [
  ['NO_RAW_COLOR', ['.a { color: #fff; }', '.a { background: oklch(0.5 0.1 200); }', '.a { color: red; }'], ['.a { color: var(--void-sys-color-text); }', '.a { color: currentColor; }']],
  ['NO_IMPORTANT', ['.a { color: var(--void-sys-color-text) !important; }'], ['.a { color: var(--void-sys-color-text); }']],
  ['NO_RAW_SPACING', ['.a { padding: 12px; }', '.a { gap: 1.1rem; }'], ['.a { padding: var(--void-sys-space-3); }', '.a { margin: 0 auto; }', '.a { gap: 1px; }']],
  ['OVERRIDE_SYS_NOT_REF', [':root { --void-ref-color-azure-600: var(--x); }'], ['[data-void-brand="acme"] { --void-sys-color-accent: var(--x); }']],
  ['NO_PRIVATE_VARS', ['.cta { --_void-button-bg: var(--void-sys-color-danger); }'], ['.cta { --void-button-bg: var(--void-sys-color-danger); }']],
  ['KNOWN_TOKENS', ['.a { color: var(--void-color-text); }', '.a { --void-buton-bg: var(--void-sys-color-accent); }'], ['.a { color: var(--void-sys-color-text); }', '.a { color: var(--void-tone-fg); }']],
  ['TOKEN_ROLE_MATCH', ['.a { color: var(--void-sys-color-surface-0); }', '.a { --void-button-bg: var(--void-sys-color-text); }'], ['.a { background: var(--void-sys-color-surface-0); }', '.a { --void-button-fg: var(--void-sys-color-accent-fg); }']],
  ['OVERRIDE_VIA_COMP_VAR', ['.checkout .void-button { border-radius: 999px; }'], ['.checkout { --void-button-radius: 999px; }', '.toolbar .void-button { margin-inline-start: auto; }']],
];

describe('CSS rules', () => {
  for (const [id, bad, good] of CSS_CASES) {
    for (const b of bad) test(`${id} ✗ ${b}`, async () => expect((await checkCss(b, 'app.css')).map((d) => d.rule)).toContain(id));
    for (const g of good) test(`${id} ✓ ${g}`, async () => expect((await checkCss(g, 'app.css')).map((d) => d.rule)).not.toContain(id));
  }
  test('every CSS plugin has fixtures', () => {
    const covered = new Set(CSS_CASES.map(([id]) => id));
    for (const p of CSS_PLUGINS) expect(covered).toContain(p.id);
  });
});

describe('autofix', () => {
  test('spacing on the scale is rewritten to sys space tokens (JSX and CSS)', async () => {
    const code = jsx("<div style={{ gap: 12, padding: '8px 16px', margin: 7 }} />");
    expect(applyFixes(code, await checkSource(code, 'view.tsx'))).toContain("gap: 'var(--void-sys-space-3)', padding: 'var(--void-sys-space-2) var(--void-sys-space-4)', margin: 7");
    const css = '.a { padding: 0.5rem 1rem; gap: 13px; }';
    expect(applyFixes(css, await checkCss(css, 'a.css'))).toBe('.a { padding: var(--void-sys-space-2) var(--void-sys-space-4); gap: 13px; }');
  });
});

describe('project-wide rules (void-ds check)', () => {
  const project = async (files: Record<string, string>) => {
    const dir = await mkdtemp(join(tmpdir(), 'void-check-'));
    for (const [name, code] of Object.entries(files)) await writeFile(join(dir, name), code);
    return (await checkProject(Object.keys(files).map((f) => join(dir, f)))).diagnostics.map((d) => d.rule);
  };
  test('PROVIDERS_AT_ROOT: useToast with no ToastProvider anywhere', async () => {
    expect(await project({ 'page.tsx': "import { useToast } from '@void-ds/react';\nexport const P = () => { useToast(); return null; };\n" })).toContain('PROVIDERS_AT_ROOT');
    expect(await project({
      'page.tsx': "import { useToast } from '@void-ds/react';\nexport const P = () => { useToast(); return null; };\n",
      'root.tsx': "import { ToastProvider } from '@void-ds/react';\nexport const R = ({ children }) => <ToastProvider>{children}</ToastProvider>;\n",
    })).not.toContain('PROVIDERS_AT_ROOT');
  });
  test('LOAD_CSS_ONCE: the stylesheet imported in two files', async () => {
    expect(await project({ 'a.tsx': "import '@void-ds/css';\n", 'b.tsx': "import '@void-ds/css';\n" })).toContain('LOAD_CSS_ONCE');
    expect(await project({ 'a.tsx': "import '@void-ds/css';\n", 'b.tsx': 'export const x = 1;\n' })).not.toContain('LOAD_CSS_ONCE');
  });
});

describe('ESLint adapter (eslint-plugin-void)', () => {
  test('the same rules report the same IDs inside ESLint (espree, JSX)', async () => {
    const code = jsx("<Button variant=\"primary\">OK</Button><p style={{ color: '#fff', gap: 12 }}>x</p><button>Go</button>");
    const linter = new Linter({ configType: 'flat' });
    const messages = linter.verify(code, [
      { ...plugin.configs.recommended, files: ['**/*.jsx'], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } } as Linter.Config,
    ], 'view.jsx');
    const fromEslint = messages.map((m) => /\((\w+)\)$/.exec(m.message)?.[1] ?? m.message).sort();
    const fromOxc = (await checkSource(code, 'view.jsx')).map((d) => d.rule).sort();
    expect(fromEslint).toEqual(fromOxc);
    expect(fromEslint).toEqual(expect.arrayContaining(['MANIFEST_PROPS', 'LABEL_VERB_FIRST', 'NO_RAW_COLOR', 'NO_RAW_SPACING', 'IMPORT_NOT_REIMPLEMENT']));
  });
  test('ESLint applies the spacing autofix', () => {
    const linter = new Linter({ configType: 'flat' });
    const out = linter.verifyAndFix(jsx('<div style={{ gap: 12 }} />'), [
      { ...plugin.configs.recommended, files: ['**/*.jsx'], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } } as Linter.Config,
    ], 'view.jsx');
    expect(out.output).toContain("gap: 'var(--void-sys-space-3)'");
  });
});

describe('contract with @void-ds/knowledge', () => {
  const lintChecks = RULES.filter((r) => !r.deprecated).flatMap((r) => r.checks.map((c) => ({ id: r.id, c })));
  test('every eslint/stylelint check a rule names exists and reports that rule', () => {
    for (const { id, c } of lintChecks) {
      if ('phase' in c && c.phase) continue;
      if (c.kind === 'eslint') expect(JSX_RULES[c.rule.replace(/^void\//, '')]?.meta.docs.voidRule, c.rule).toBe(id);
      if (c.kind === 'stylelint') expect(CSS_RULE_IDS[c.rule], c.rule).toBe(id);
    }
  });
  test('no check is left at a planned phase', () => {
    expect(lintChecks.filter(({ c }) => 'phase' in c && c.phase).map(({ id }) => id)).toEqual([]);
  });
  test('every lint rule reports a rule that names it as a check', () => {
    for (const [name, r] of Object.entries(JSX_RULES))
      expect(RULES.find((x) => x.id === r.meta.docs.voidRule)?.checks.some((c) => c.kind === 'eslint' && c.rule === `void/${name}`), name).toBe(true);
  });
  test('SARIF output names each rule with a help URL', async () => {
    const sarif = JSON.parse(formatSarif({ files: 1, diagnostics: await checkSource(jsx('<Button variant="primary">Save</Button>'), 'v.tsx') }));
    expect(sarif.runs[0].tool.driver.rules[0]).toMatchObject({ id: 'MANIFEST_PROPS', helpUri: expect.stringContaining('#rule-manifest-props') });
  });
});
