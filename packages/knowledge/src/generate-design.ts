// docs:design (SPEC §9.2): renders DESIGN.md and each package's README.agent.md
// from the built manifests and the knowledge rules. Never edit those files by hand.
//
//   bun run docs:design           write      (bun packages/knowledge/src/cli.ts design)
//   bun run docs:design --check   fail if any committed file is stale (CI)
//
// Inputs (run `bun run build` first):
//   packages/tokens/dist/json/tokens.json      every token with its CSS value
//   packages/react/dist/void.manifest.json     component manifests (*.meta.ts)
//   packages/elements/custom-elements.json     element tags and attributes
//   packages/agent/skills/*/SKILL.md          skills (see generate-agent.ts for what they feed)

import { readFileSync } from 'node:fs';
import { lint } from '@google/design.md/linter';
import { BUDGETS, estimateTokens } from './budget.ts';
import { agentOutputs } from './generate-agent.ts';
import { evaluate, hex, toSrgb8, type Mode } from '../../tokens/lib/color.ts';
import { activeRules } from './rules.ts';
import type { Rule } from './types.ts';

const RULES = activeRules();
const level = (r: Rule) => r.level.replace('_', ' ');

const root = new URL('../../../', import.meta.url).pathname;
const read = async (p: string) => JSON.parse(await Bun.file(root + p).text());
const tokens = await read('packages/tokens/dist/json/tokens.json');
const react = await read('packages/react/dist/void.manifest.json');
const cem = await read('packages/elements/custom-elements.json');
const version = (p: string) => JSON.parse(readFileSync(root + p, 'utf8')).version as string;

type Tok = { name: string; value: string; description?: string };
const brandIds = Object.keys(tokens.brands);
const lookupFor = (id: string) => {
  const map = new Map<string, string>([...tokens.global, ...tokens.brands[id].tokens].map((t: Tok) => [t.name, t.value]));
  return (n: string) => map.get(n);
};
const roleHex = (id: string, role: string, mode: Mode) => {
  const c = evaluate(`var(--void-sys-color-${role})`, mode, lookupFor(id));
  // composite translucent roles over the brand canvas for a readable hex
  const canvas = evaluate('var(--void-sys-color-surface-0)', mode, lookupFor(id));
  const [r, g, b] = toSrgb8(c), [R, G, B] = toSrgb8(canvas);
  const a = c.alpha;
  return hex([Math.round(r * a + R * (1 - a)), Math.round(g * a + G * (1 - a)), Math.round(b * a + B * (1 - a))]);
};
const brandToken = (id: string, name: string) => (tokens.brands[id].tokens as Tok[]).find((t) => t.name === name)?.value;

const QUICK: [string, string][] = [
  ['Page background', 'surface-0'], ['Card surface', 'surface-raised'], ['Menu / dialog surface', 'surface-overlay'], ['Input background', 'field'],
  ['Heading text', 'text-strong'], ['Body text', 'text'], ['Secondary text', 'text-muted'], ['Placeholder / helper', 'text-subtle'],
  ['Primary action', 'accent'], ['Primary hover', 'accent-hover'], ['Label on primary', 'accent-fg'], ['Soft accent background', 'accent-wash'],
  ['Hairline ring / divider', 'hairline'], ['Control border', 'hairline-strong'], ['Focus ring', 'focus'], ['Inline code', 'code-fg'],
  ['Info', 'info'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger'],
];

// ── Frontmatter (Google DESIGN.md spec, version alpha) ──────────────────────
// Keys the spec knows: colors, typography, rounded, spacing, components. Each
// brand gets its own file; light values use the role name, dark values the
// same name + "-dark". Every colour is used by a component, so the official
// linter can check each text/background pair (and reports no orphans).
const COLORS: [string, string][] = [
  ['primary', 'accent'], ['primary-hover', 'accent-hover'], ['on-primary', 'accent-fg'], ['primary-container', 'accent-wash'],
  ['secondary', 'secondary'], ['on-secondary', 'secondary-fg'],
  ['neutral', 'surface-0'], ['surface', 'surface-raised'], ['surface-overlay', 'surface-overlay'], ['surface-field', 'field'],
  ['on-surface', 'text'], ['on-surface-strong', 'text-strong'], ['on-surface-muted', 'text-muted'], ['on-surface-subtle', 'text-subtle'],
  ['code', 'code-fg'],
  ['info', 'info'], ['on-info', 'info-on'], ['info-container', 'info-wash'], ['on-info-container', 'info-fg'],
  ['success', 'success'], ['on-success', 'success-on'], ['success-container', 'success-wash'], ['on-success-container', 'success-fg'],
  ['warning', 'warning'], ['on-warning', 'warning-on'], ['warning-container', 'warning-wash'], ['on-warning-container', 'warning-fg'],
  ['error', 'danger'], ['on-error', 'danger-on'], ['error-container', 'danger-wash'], ['on-error-container', 'danger-fg'],
];
type Comp = Record<string, string>;
const COMPONENTS: Record<string, Comp> = {
  'button-primary': { backgroundColor: 'primary', textColor: 'on-primary', typography: '{typography.label-md}', rounded: '{rounded.md}', height: '2.25rem', padding: '0.75rem' },
  'button-primary-hover': { backgroundColor: 'primary-hover', textColor: 'on-primary' },
  'button-secondary': { backgroundColor: 'secondary', textColor: 'on-secondary', typography: '{typography.label-md}', rounded: '{rounded.md}', height: '2.25rem', padding: '0.75rem' },
  'page': { backgroundColor: 'neutral', textColor: 'on-surface', typography: '{typography.body-md}' },
  'card': { backgroundColor: 'surface', textColor: 'on-surface', rounded: '{rounded.lg}', padding: '1.25rem' },
  'card-title': { backgroundColor: 'surface', textColor: 'on-surface-strong', typography: '{typography.headline-sm}' },
  'dialog': { backgroundColor: 'surface-overlay', textColor: 'on-surface', rounded: '{rounded.lg}', padding: '1.5rem' },
  'input': { backgroundColor: 'surface-field', textColor: 'on-surface', typography: '{typography.body-md}', rounded: '{rounded.md}', height: '2.25rem', padding: '0.75rem' },
  'field-hint': { backgroundColor: 'neutral', textColor: 'on-surface-muted', typography: '{typography.body-sm}' },
  'placeholder': { backgroundColor: 'surface-field', textColor: 'on-surface-subtle' },
  'code-inline': { backgroundColor: 'neutral', textColor: 'code', typography: '{typography.code}' },
  'badge-accent': { backgroundColor: 'primary-container', textColor: 'on-surface-strong', typography: '{typography.label-sm}', rounded: '{rounded.sm}' },
  ...Object.fromEntries(['info', 'success', 'warning', 'error'].flatMap((t) => [
    [`button-${t}`, { backgroundColor: t, textColor: `on-${t}`, rounded: '{rounded.md}' }],
    [`alert-${t}`, { backgroundColor: `${t}-container`, textColor: `on-${t}-container`, rounded: '{rounded.lg}', padding: '1rem' }],
  ])),
};
const px = (v: string) => v.endsWith('rem') ? v : v === '0' ? '0px' : v;
const family = (v: string | undefined) => (v ?? '').split(',')[0]!.replace(/['"]/g, '').trim();
const refVal = (n: string) => (tokens.global as Tok[]).find((t) => t.name === n)?.value.replace(/^var\((--void-ref-[\w-]+)\)$/, '$1');
const g = (n: string) => { const v = refVal(n); return v?.startsWith('--') ? (tokens.global as Tok[]).find((t) => t.name === v)?.value : v; };

function frontmatter(id: string, name: string, description: string): string[] {
  const y: string[] = ['---', 'version: alpha', `name: "${name}"`, `description: "${description.replace(/"/g, "'")}"`, 'colors:'];
  for (const mode of ['light', 'dark'] as const) for (const [n, role] of COLORS) y.push(`  ${n}${mode === 'dark' ? '-dark' : ''}: "${roleHex(id, role, mode)}"`);
  const f = (k: string) => family(brandToken(id, `--void-sys-font-${k}`));
  const w = brandToken(id, '--void-sys-heading-weight') ?? '700';
  const tr = brandToken(id, '--void-sys-heading-tracking');
  const type: [string, string, string, number | string, string, string?][] = [
    ['headline-display', 'display', '4xl', w, 'tight', tr], ['headline-lg', 'display', '3xl', w, 'tight', tr], ['headline-md', 'display', '2xl', w, 'tight', tr],
    ['headline-sm', 'display', 'xl', w, 'snug'], ['body-lg', 'body', 'lg', 400, 'normal'], ['body-md', 'body', 'md', 400, 'normal'], ['body-sm', 'body', 'sm', 400, 'normal'],
    ['label-lg', 'ui', 'md', 500, 'snug'], ['label-md', 'ui', 'sm', 500, 'snug'], ['label-sm', 'ui', 'xs', 500, 'snug'], ['code', 'mono', 'sm', 400, 'normal'],
  ];
  y.push('typography:');
  for (const [n, fam, size, weight, lead, track] of type) {
    y.push(`  ${n}:`, `    fontFamily: "${f(fam)}"`, `    fontSize: ${g(`--void-sys-text-${size}`)}`, `    fontWeight: ${weight}`, `    lineHeight: ${g(`--void-sys-leading-${lead}`)}`);
    if (track && track !== 'normal') y.push(`    letterSpacing: ${track}`);
  }
  y.push('rounded:', '  none: 0px');
  for (const k of ['sm', 'md', 'lg']) y.push(`  ${k}: ${brandToken(id, `--void-sys-radius-${k}`)}`);
  y.push(`  full: ${g('--void-sys-radius-full')}`, 'spacing:');
  for (const k of ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12']) y.push(`  "${k}": ${px(g(`--void-sys-space-${k}`) ?? '')}`);
  y.push('components:');
  for (const mode of ['light', 'dark'] as const) {
    for (const [n, c] of Object.entries(COMPONENTS)) {
      y.push(`  ${n}${mode === 'dark' ? '-dark' : ''}:`);
      for (const [k, v] of Object.entries(c)) {
        const val = k === 'backgroundColor' || k === 'textColor' ? `{colors.${v}${mode === 'dark' ? '-dark' : ''}}` : v;
        y.push(`    ${k}: "${val}"`);
      }
    }
  }
  y.push('---');
  return y;
}
const yaml = frontmatter(brandIds.find((id) => tokens.brands[id].isDefault) ?? brandIds[0]!, 'Void DS',
  `Cross-project design system. ${brandIds.length} first-party brands (${brandIds.join(', ')}) × light/dark; this file's tokens are the default brand, and DESIGN.<brand>.md has each brand. OKLCH tokens, cascade-layered CSS, React (Radix) and light-DOM web components. GENERATED by @void-ds/knowledge (bun run docs:design).`);


// ── Spec sections (Colors … Shapes, Do's and Don'ts) and appendices ────────
const DEFAULT = brandIds.find((id) => tokens.brands[id].isDefault) ?? brandIds[0]!;
const quickTable = (id: string, mode: Mode) => `| Role | Token | Hex |\n|---|---|---|\n${QUICK.map(([label, role]) => `| ${label} | \`--void-sys-color-${role}\` | ${roleHex(id, role, mode)} |`).join('\n')}`;
function foundations(id: string): string {
  const b = tokens.brands[id];
  const f = (k: string) => family(brandToken(id, `--void-sys-font-${k}`));
  return `## Colors

Colours are **roles**, not swatches: use \`--void-sys-color-*\` (or a component's \`tone\`), never a hex. Each brand sets the roles; \`data-void-mode\` switches light and dark. In the YAML above, \`primary\` is the accent, \`neutral\` the page, \`surface\` a card, \`on-*\` the text that sits on each, and the \`-dark\` names are dark mode. Status colours come in four tones (info, success, warning, danger/\`error\`), each with a solid, an \`on-\` label colour, a \`-container\` wash and an \`on-…-container\` text colour. Every text/background pair passes WCAG AA in both modes; the tokens build fails otherwise.

### ${b.name} · light

${quickTable(id, 'light')}

### ${b.name} · dark

${quickTable(id, 'dark')}

## Typography

${b.name} sets display type in **${f('display')}**, body in **${f('body')}**, UI labels in **${f('ui')}** and code in **${f('mono')}**. Sizes step through \`--void-sys-text-xs\` … \`-4xl\`; use \`Heading\` (level and size are independent) and \`Text\` rather than raw font sizes. Headings are weight ${brandToken(id, '--void-sys-heading-weight') ?? 700} with tight leading; body copy uses ${g('--void-sys-leading-normal')} line height, and long-form reading goes in \`Prose\`.

## Layout

Spacing is a 4px-based scale, \`--void-sys-space-0\` … \`-12\` (0–48px). Lay out with \`Stack\` (one axis, \`gap\`), \`Grid\` (columns, \`gap\`) and \`Container\` (max width: sm 42rem for reading, 72rem default). App pages use \`AppShell\` (sidebar, header, main). Never write px or rem literals for gap, padding or margin.

## Elevation & Depth

Depth comes from **tonal surfaces first, shadows second**: the page is \`surface-0\`, cards are \`surface-raised\` with a hairline ring and an xs shadow, menus and dialogs are \`surface-overlay\` with \`--void-sys-shadow-overlay\` over a scrim. In dark mode surfaces get lighter as they rise, and shadows deepen. Interactive cards lift on hover with \`--void-sys-shadow-hover\`.

## Shapes

Corners are ${['sm', 'md', 'lg'].map((k) => `${brandToken(id, `--void-sys-radius-${k}`)} (${k})`).join(', ')}: \`sm\` for badges and checkboxes, \`md\` for buttons and inputs, \`lg\` for cards, dialogs and alerts; avatars and switches are fully round. Don't mix radii inside one component.

`;
}
const lc = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0]!.toLowerCase() + t.slice(1) : t);
function dosAndDonts(): string {
  const doRules = RULES.filter((r) => r.level === 'MUST' || r.level === 'SHOULD');
  const dontRules = RULES.filter((r) => r.level === 'MUST_NOT' || r.level === 'SHOULD_NOT');
  return `## Do's and Don'ts

${doRules.map((r) => `- Do ${lc(r.text)} (**${level(r)}**, ID: ${r.id})`).join('\n')}
${dontRules.map((r) => `- Don't ${lc(r.text)} (**${level(r)}**, ID: ${r.id})`).join('\n')}
`;
}
function brandsAndTones(): string {
  return `## Brands

| Brand | Attribute | Display / body / UI / mono | Radius sm · md · lg | Tokens |
|---|---|---|---|---|
${brandIds.map((id) => `| **${tokens.brands[id].name}**${tokens.brands[id].isDefault ? ' (default)' : ''} | \`data-void-brand="${id}"\` | ${['display', 'body', 'ui', 'mono'].map((k) => family(brandToken(id, `--void-sys-font-${k}`))).join(' / ')} | ${['sm', 'md', 'lg'].map((k) => brandToken(id, `--void-sys-radius-${k}`)).join(' · ')} | DESIGN.${id}.md |`).join('\n')}

${brandIds.map((id) => `- **${tokens.brands[id].name}:** ${tokens.brands[id].tagline}`).join('\n')}

## Tones

Tone-aware components take \`data-tone\` (React: \`tone\`): \`accent · neutral · info · success · warning · danger\`. Each tone exposes the same slots as sys colours: \`--void-sys-color-{tone}\`, \`-hover\`, \`-fg\`, \`-wash\`, \`-muted\`, \`-border\`, \`-on\`. Never hard-code a status colour.

`;
}

// ── Body ────────────────────────────────────────────────────────────────────
const comps = react.components as any[];
const tagOf = new Map<string, any>(cem.modules.flatMap((m: any) => m.declarations).map((d: any) => [d.tagName, d]));
const md: string[] = [];
md.push(`# Void DS

> GENERATED by \`bun run docs:design\` from the token and component manifests. Do not edit; CI fails if this file is stale.

## Overview

- **Packages:** \`@void-ds/tokens\` (DTCG tokens → CSS variables), \`@void-ds/css\` (cascade-layered component CSS), \`@void-ds/react\` (Radix-based components), \`@void-ds/elements\` (light-DOM custom elements). React and elements emit the **same classes and data attributes**, so one stylesheet styles both.
- **Theme = brand × mode.** Set \`data-void-brand\` and/or \`data-void-mode\` on \`<html>\` or any subtree; they nest. Signal is the default on \`:root\`; modes follow the OS unless set.
- **Layers:** \`void.reset, void.tokens, void.themes, void.base, void.components, void.utilities\`. Your unlayered CSS always wins; never use \`!important\`.
- **Token tiers:** \`--void-ref-*\` primitives → \`--void-sys-*\` semantic roles (the theming surface) → \`--void-{component}-*\` component variables (per-instance overrides).

${foundations(DEFAULT)}
## Components

`);
for (const tier of ['T1', 'T2', 'T3', 'T4'] as const) {
  md.push(`### ${{ T1: 'T1 · Foundations', T2: 'T2 · Forms', T3: 'T3 · Overlays', T4: 'T4 · Navigation & feedback' }[tier]}\n`);
  for (const c of comps.filter((c) => c.tier === tier)) {
    const el = c.element && tagOf.get(c.element) ? `\`<${c.element}>\`` : '—';
    md.push(`#### ${c.name}\n\n${c.description}\n`);
    md.push(`- **React:** \`<${c.name}>\`${c.radix ? ` (Radix ${c.radix})` : ''} · **Element:** ${el} · **CSS:** \`${c.css}\``);
    md.push(`- **Anatomy:** ${Object.entries(c.anatomy).map(([k, v]) => `${k} \`${v}\``).join(', ')}`);
    const props = Object.entries<any>(c.props);
    if (props.length) md.push(`- **Props:** ${props.map(([k, p]) => `\`${k}\`${p.values ? ` (${p.values.join(' | ')})` : ''}${p.attribute ? ` → \`${p.attribute}\`` : ''}`).join('; ')}`);
    md.push(`- **States:** ${c.states.join(', ')}`);
    if (c.a11y.keyboard) md.push(`- **Keyboard:** ${Object.entries(c.a11y.keyboard).map(([k, v]) => `${k}: ${v}`).join(' · ')}`);
    md.push(`- **A11y:** ${c.a11y.notes.join(' ')}`);
    if (c.do.length) md.push(`- **Do:** ${c.do.join(' ')}`);
    if (c.dont.length) md.push(`- **Don't:** ${c.dont.join(' ')}`);
    md.push('');
  }
}
md.push(dosAndDonts());
md.push(brandsAndTones());
md.push(`## Agent Prompt Guide\n\nHex values are resolved from the built tokens (translucent roles composited over the page). Prefer the token or component over the hex in code. Other brands' values: ${brandIds.filter((id) => id !== DEFAULT).map((id) => `DESIGN.${id}.md`).join(', ')}.\n`);
md.push(`### Example prompts\n`);
for (const c of comps) {
  const variant = c.props.variant?.values?.[1];
  const attr = variant ? ` variant="${variant}"` : '';
  md.push(`**${c.name}:** "Use ${c.radix ? `@void-ds/react \`<${c.name}${attr}>\`` : `\`<${c.name}${attr}>\``}${c.element && tagOf.get(c.element) ? ` (or \`<${c.element}${attr}>\`)` : ''}; in plain HTML use \`${Object.values(c.anatomy)[0]}\`${variant ? ` with \`data-variant="${variant}"\`` : ''}. ${c.do[0] ?? ''}"\n`);
}
const design = [...yaml, '', ...md].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';

// ── README.agent.md slices ──────────────────────────────────────────────────
const head = (pkg: string) => `# ${pkg} · agent notes\n\n> GENERATED by \`bun run docs:design\`. The full guide is DESIGN.md in the Void DS repo.\n`;
const rulesFor = (ids: string[]) => RULES.filter((r) => ids.includes(r.id)).map((r) => `- **${level(r)}** ${r.text} (ID: ${r.id})`).join('\n');
const slices: Record<string, string> = {
  'packages/tokens/README.agent.md': `${head('@void-ds/tokens')}
Import \`@void-ds/tokens/css\` (or \`@void-ds/css\`, which includes it). Brands: ${brandIds.map((id) => `\`${id}\``).join(', ')}; modes: \`light\`, \`dark\`.

${rulesFor(['NO_RAW_COLOR', 'THEME_VIA_ATTRIBUTES', 'OVERRIDE_SYS_NOT_REF', 'CONTRAST_GATE', 'THEME_SCRIPT'])}

Public theming surface: ${(tokens.global as Tok[]).filter((t) => t.name.startsWith('--void-sys')).length} global sys tokens plus ${(tokens.brands[brandIds[0]!].tokens as Tok[]).filter((t) => t.name.startsWith('--void-sys')).length} per-brand sys tokens. See \`@void-ds/tokens/manifest\`.
`,
  'packages/css/README.agent.md': `${head('@void-ds/css')}
${rulesFor(['LOAD_CSS_ONCE', 'OVERRIDE_VIA_COMP_VAR', 'NO_PRIVATE_VARS', 'NO_IMPORTANT', 'USE_TONE_NOT_COLOR'])}

| Component | Root | Attributes |
|---|---|---|
${comps.map((c) => `| ${c.name} | \`${Object.values(c.anatomy)[0]}\` | ${Object.values<any>(c.props).map((p) => p.attribute).filter(Boolean).map((a) => `\`${a}\``).join(', ') || '—'} |`).join('\n')}
`,
  'packages/react/README.agent.md': `${head('@void-ds/react')}
${rulesFor(['LOAD_CSS_ONCE', 'OVERRIDE_VIA_COMP_VAR', 'USE_TONE_NOT_COLOR', 'ICON_BUTTON_LABEL', 'PRIMARY_ONCE', 'DESTRUCTIVE_CONFIRM', 'PORTAL_SCOPE', 'FIELD_WIRING'])}

${comps.map((c) => `- \`<${c.name}>\` — ${c.description}`).join('\n')}

Machine-readable: \`@void-ds/react/manifest\`. Skill: \`@void-ds/react/agent/SKILL.md\`.
`,
  'packages/elements/README.agent.md': `${head('@void-ds/elements')}
${rulesFor(['LOAD_CSS_ONCE', 'THEME_VIA_ATTRIBUTES', 'ICON_BUTTON_LABEL'])}

${[...tagOf.values()].map((d) => `- \`<${d.tagName}>\` ${d.attributes.length ? `(${d.attributes.map((a: any) => a.name).join(', ')})` : ''} — ${d.description}`).join('\n')}

Machine-readable: \`custom-elements.json\`.
`,
};

const perBrand = Object.fromEntries(brandIds.map((id) => {
  const b = tokens.brands[id];
  const doc = [...frontmatter(id, `Void DS · ${b.name}`, `${b.tagline} The ${b.name} brand of Void DS (data-void-brand="${id}"). GENERATED by @void-ds/knowledge (bun run docs:design).`), '',
    `# Void DS · ${b.name}\n\n> GENERATED by \`bun run docs:design\`. Tokens for one brand; components, rules and guidance are in DESIGN.md.\n`,
    `## Overview\n\n${b.tagline} Apply it with \`data-void-brand="${id}"\` on \`<html>\` or any subtree; \`data-void-mode="light|dark"\` picks the mode (default: the OS). Brands change only sys tokens and personality tokens, never component structure.\n`,
    foundations(id),
    `## Components\n\nSame components as every Void DS brand: see DESIGN.md or \`@void-ds/react/manifest\`. The \`components\` tokens above show how this brand colours the common ones.\n`,
    dosAndDonts()].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
  return [`DESIGN.${id}.md`, doc];
}));
const agent = agentOutputs();
const outputs: Record<string, string> = { 'DESIGN.md': design, ...perBrand, ...slices, ...agent.outputs };
const check = Bun.argv.includes('--check');
let stale = 0;
for (const [path, content] of Object.entries(outputs)) {
  const file = Bun.file(root + path);
  const current = (await file.exists()) ? await file.text() : null;
  if (current === content) continue;
  if (check) { stale++; console.error(`✗ ${path} is stale; run bun run docs:design`); }
  else await Bun.write(root + path, content);
}
// Google's DESIGN.md linter (errors and warnings both fail) and the T3 budget (SPEC-AGENTIC §4).
let bad = agent.errors.length;
for (const e of agent.errors) console.error(`✗ ${e}`);
for (const [path, content] of Object.entries(outputs)) {
  if (!/^DESIGN(\.[a-z]+)?\.md$/.test(path)) continue;
  for (const f of lint(content).findings) if (f.severity !== 'info') { bad++; console.error(`✗ ${path}: ${f.rule} ${f.path ?? ''} ${f.message}`); }
}
const designTokens = estimateTokens(design);
if (designTokens > BUDGETS.design) { bad++; console.error(`✗ DESIGN.md is ~${designTokens} tokens; the T3 budget is 20k`); }
if ((check && stale) || bad) process.exit(1);
console.log(check ? `✓ docs:design up to date (${Object.keys(outputs).length} files)` : `✓ docs:design wrote ${Object.keys(outputs).length} files`);
