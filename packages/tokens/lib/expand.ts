// Brand expansion (the Style Dictionary preprocessor, SPEC §5.3 / §5.5.2).
//
// A brand file authors:
//   ref.color.<family>   with $extensions["dev.void-ds"].ramp | .neutral  → generator inputs
//   sys.color.<role>     with $value (light) and $extensions["dev.void-ds"].dark
//   fonts, radii, personality, prose
// Expansion turns generator inputs into concrete ramp tokens, then derives the
// component-layer roles and the Chakra-style tone slots from the authored roles.
// Derived tokens are aliases/expressions over other tokens, never new hues.

import { hueRamp, neutralRamp, oklchString, type NeutralSpec, type RampSpec } from './palette.ts';

export const NS = 'dev.void-ds';
export const STATUS = ['info', 'success', 'warning', 'danger'] as const;
export type Status = (typeof STATUS)[number];

export interface BrandMeta {
  id: string;
  name: string;
  letter?: string;
  default?: boolean;
  /** Display order (first-party brands: Signal 1, Neon 2, Editorial 3). */
  order?: number;
  source?: string;
  changes?: string[];
  /** Status → hue family, e.g. { danger: "red" }. */
  status: Record<Status, string>;
  /** Neutral steps used for labels on solids: "ink.0" / "ink.1000". */
  white: string;
  black: string;
}

export interface Token {
  $type?: string;
  $value?: unknown;
  $description?: string;
  $extensions?: Record<string, any>;
}
export type Tree = { [k: string]: Tree | Token | unknown };

const ext = (t: Token | undefined) => (t?.$extensions?.[NS] ?? {}) as Record<string, any>;
const alias = (familyStep: string) => `{ref.color.${familyStep}}`;
const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;
const sysColor = (role: string) => `{sys.color.${role}}`;

/** Solid steps per status: [light base, light hover, dark base, dark hover]. */
const SOLID: Record<Status, [number, number, number, number]> = {
  info: [700, 800, 400, 300],
  success: [700, 800, 400, 300],
  warning: [400, 500, 400, 300],
  // Danger is a vivid crimson (600 light / 500 dark) so it reads as fatal.
  danger: [600, 700, 500, 400],
};

function color(light: string, dark: string, description?: string): Token {
  return { $type: 'color', $value: light, ...(description && { $description: description }), $extensions: { [NS]: { dark, derived: true } } };
}

/** Expand a brand tree in place and return it. */
export function expandBrand(tree: Tree, meta: BrandMeta): Tree {
  // 1 · ramps
  const refColor = (tree.ref as any)?.color as Record<string, Token & Record<string, unknown>> | undefined;
  if (!refColor) throw new Error(`brand "${meta.id}": missing ref.color`);
  for (const [family, group] of Object.entries(refColor)) {
    const x = ext(group);
    const steps = x.ramp ? hueRamp(family, x.ramp as RampSpec) : x.neutral ? neutralRamp(x.neutral as NeutralSpec) : undefined;
    if (!steps) continue;
    for (const [step, c] of steps) (group as Record<string, unknown>)[step] = { $type: 'color', $value: oklchString(c) };
  }

  // 2 · derived roles + tone slots
  const roles = ((tree.sys as any).color ??= {}) as Record<string, Token>;
  const need = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-strong', 'accent'];
  for (const r of need) if (!roles[r]) throw new Error(`brand "${meta.id}": missing sys.color.${r}`);
  const add = (k: string, t: Token) => { if (!roles[k]) roles[k] = t; };
  const S0 = sysColor('surface-0');

  add('accent-wash', color(mix(sysColor('accent'), 12, S0), mix(sysColor('accent'), 22, S0), 'Subtle accent background (soft variants, highlights).'));
  add('accent-ring', color(mix(sysColor('accent'), 40, 'transparent'), mix(sysColor('accent'), 45, 'transparent'), 'Soft focus ring around fields.'));
  add('accent-muted', color(mix(sysColor('accent'), 20, S0), mix(sysColor('accent'), 28, S0), 'Soft-variant hover background.'));
  const ts = sysColor('text-strong');
  add('hairline', color(mix(ts, 10, 'transparent'), mix(ts, 10, 'transparent'), 'Alpha ring for cards, menus, dialogs, dividers.'));
  add('hairline-strong', color(mix(ts, 18, 'transparent'), mix(ts, 16, 'transparent'), 'Alpha border for controls and the raised secondary button.'));
  add('fill-hover', color(mix(ts, 5, 'transparent'), mix(ts, 6, 'transparent'), 'Neutral hover fill (ghost buttons, menu items).'));
  add('fill-active', color(mix(ts, 9, 'transparent'), mix(ts, 10, 'transparent'), 'Neutral pressed fill, progress and switch tracks.'));
  add('surface-raised', color(S0, sysColor('surface-1'), 'Cards. Lighter than the page in dark mode.'));
  add('surface-overlay', color(S0, sysColor('surface-2'), 'Menus, popovers, dialogs, toasts.'));
  add('field', color(S0, mix(ts, 4, 'transparent'), 'Input, checkbox and radio backgrounds.'));
  add('surface-selected', color(S0, sysColor('surface-3'), 'Active segment / enclosed tab.'));

  for (const s of STATUS) {
    const hue = meta.status[s];
    if (!hue || !refColor[hue]) throw new Error(`brand "${meta.id}": status ${s} → unknown family "${hue}"`);
    const [lb, lh, db, dh] = SOLID[s];
    const warn = s === 'warning';
    const r = (step: number) => alias(`${hue}.${step}`);
    add(s, color(r(lb), r(db), `${s} base: icons, dots, solid fills.`));
    add(`${s}-hover`, color(r(lh), r(dh), `${s} solid hover.`));
    add(`${s}-fg`, color(r(800), r(300), `${s} text on its wash.`));
    add(`${s}-wash`, color(mix(r(500), 12, S0), mix(r(500), 22, S0), `${s} subtle background.`));
    add(`${s}-muted`, color(mix(r(500), 24, S0), mix(r(500), 34, S0), `${s} soft hover background.`));
    add(`${s}-border`, color(r(300), r(700), `${s} border / ring.`));
    add(`${s}-on`, color(alias(warn ? meta.black : meta.white), alias(meta.black), `Label on a ${s} solid.`));
  }
  return tree;
}

/** Brand metadata lives on the brand file's root $extensions. */
export function brandMeta(file: Tree): BrandMeta {
  const meta = ext(file as Token).brand as BrandMeta | undefined;
  if (!meta?.id) throw new Error('brand file: missing $extensions["dev.void-ds"].brand.id');
  return meta;
}
