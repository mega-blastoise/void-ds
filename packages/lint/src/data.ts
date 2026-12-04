// What the rules know about Void DS: a build-time snapshot (scripts/gen-data.ts)
// plus the colour-role and CSS-property classifications shared by the JSX and
// CSS rules.
import data from '../.generated/data.json' with { type: 'json' };

export type Level = 'MUST' | 'MUST_NOT' | 'SHOULD' | 'SHOULD_NOT';
export interface RuleInfo { level: Level; text: string; fix: string | null }

export const RULES: Record<string, RuleInfo> = data.rules as Record<string, RuleInfo>;
export const TOKENS: ReadonlySet<string> = new Set(data.tokens);
export const COMPONENT_VARS: ReadonlySet<string> = new Set(data.componentVars);
export const EXPORTS: ReadonlySet<string> = new Set(data.exports);
export const COMPONENTS: Record<string, { enums: Record<string, string[]>; tone: boolean }> = data.components;
/** px → sys space step (4 → 1 … 48 → 12). */
export const SPACE_PX: Record<string, number> = data.space;

export const severityOf = (level: Level): 'error' | 'warning' => (level.startsWith('MUST') ? 'error' : 'warning');

/** Is this --void-* name real (a token, or a public variable void.css declares)? */
export const isKnownVar = (name: string): boolean => TOKENS.has(name) || COMPONENT_VARS.has(name);

/** The closest real name, for "did you mean" hints (same tier prefix, smallest edit distance). */
export function closestVar(name: string): string | undefined {
  let best: string | undefined, score = Infinity;
  for (const cand of [...TOKENS, ...COMPONENT_VARS]) {
    const d = distance(name, cand) - (cand.split('-').pop() === name.split('-').pop() ? 2 : 0);
    if (d < score) { score = d; best = cand; }
  }
  return score <= Math.max(6, name.length / 3) ? best : undefined;
}
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
}

// ── colour ───────────────────────────────────────────────────────────────────

const NAMED = 'black|white|red|green|blue|yellow|orange|purple|pink|gray|grey|brown|navy|teal|cyan|magenta|lime|maroon|olive|silver|gold|indigo|violet|crimson|salmon|coral|tomato|khaki|beige|ivory|lavender|turquoise|tan|aqua|fuchsia|plum|orchid';
const COLOR_LITERAL = new RegExp(String.raw`#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|(?<![\w-])(?:${NAMED})(?![\w-])`, 'i');

/** The first colour literal in a CSS value (hex, rgb()/oklch()/…, or a named colour), if any. */
export function colorLiteral(value: string): string | undefined {
  // named colours inside var() names (--void-sys-color-...) never count; strip identifiers first
  const v = value.replace(/--[\w-]+/g, '');
  const m = COLOR_LITERAL.exec(v);
  if (!m) return undefined;
  return m[0].endsWith('(') ? v.slice(m.index).match(/^[\w-]+\([^)]*\)?/)?.[0] ?? m[0] : m[0];
}

/** CSS properties (camelCase or kebab) that take a colour. */
export const isColorProp = (prop: string): boolean =>
  /^(--|color$|background|border(?!.*(width|radius|style|collapse|spacing|image)$)|outline(?!-(width|style|offset)$)|fill$|stroke$|caret|accent-?color|text-?decoration-?color|column-?rule-?color|box-?shadow|text-?shadow)/i.test(prop);

export type RoleUse = 'text' | 'bg' | 'border';
/** What a property paints: text, background or border (undefined: not a role-checked property). */
export function roleUseOf(prop: string): RoleUse | undefined {
  const p = prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  if (/^(color|caret-color|text-decoration-color)$/.test(p)) return 'text';
  if (/^background(-color)?$/.test(p)) return 'bg';
  if (/^(border|outline)(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?$/.test(p)) return 'border';
  // public component variables: --void-x-fg / -bg / -border
  if (/^--void-.*-(fg|color|text)$/.test(p)) return 'text';
  if (/^--void-.*-(bg|background)$/.test(p)) return 'bg';
  if (/^--void-.*-(border|ring)$/.test(p)) return 'border';
  return undefined;
}

const TONE = '(?:info|success|warning|danger)';
/** sys colour roles grouped by what they were made to paint. Roles in none of these (accent, secondary, tone bases) paint anything. */
const ROLE_ONLY: Record<RoleUse, RegExp> = {
  bg: new RegExp(`^(surface-.+|field|fill-(hover|active)|accent-(wash|muted)|${TONE}-(wash|muted))$`),
  text: new RegExp(`^(text(-.+)?|code-fg|(accent|secondary)-fg|${TONE}-(fg|on))$`),
  border: new RegExp(`^(border(-.+)?|hairline(-strong)?|accent-ring|focus|${TONE}-border)$`),
};
/** Uses that are fine for each role family (backgrounds may outline; borders may draw 1px dividers). */
const ALLOWED: Record<RoleUse, RoleUse[]> = { bg: ['bg', 'border'], text: ['text', 'border'], border: ['border', 'bg'] };

/** A sys colour role referenced in `value` that is used for something it was not made for. */
export function roleMismatch(use: RoleUse, value: string): { role: string; family: RoleUse } | undefined {
  for (const m of value.matchAll(/--void-sys-color-([a-z0-9-]+)/g)) {
    const role = m[1]!;
    for (const family of ['bg', 'text', 'border'] as const) {
      if (ROLE_ONLY[family].test(role) && !ALLOWED[family].includes(use)) return { role, family };
    }
  }
  return undefined;
}

/** Status roles (info/success/warning/danger and their slots) in a value. */
export const statusRole = (value: string): string | undefined =>
  new RegExp(`--void-sys-color-(${TONE}(-[a-z]+)?)\\b`).exec(value)?.[1];

// ── spacing ──────────────────────────────────────────────────────────────────

export const isSpacingProp = (prop: string): boolean =>
  /^(gap|row-?gap|column-?gap|padding|margin)(-?(top|right|bottom|left|block|inline|x|y)(-?(start|end))?)?$/i.test(prop);

/**
 * A raw length (px/rem, or a bare number in a React style object) outside var().
 * Not raw: 0, auto, hairlines (≤ 2px) and em (typographic spacing that scales with the text).
 */
export function rawLength(value: string | number): string | undefined {
  if (typeof value === 'number') return Math.abs(value) > 2 ? `${value}` : undefined;
  const v = value.replace(/var\([^)]*\)/g, '');
  for (const m of v.matchAll(/(?<![\w.-])(\d*\.?\d+)(px|rem)\b/g)) {
    const n = parseFloat(m[1]!);
    if (n !== 0 && !(m[2] === 'px' && n <= 2)) return m[0];
  }
  return undefined;
}

/** `12` / `12px` / `0.75rem` → `var(--void-sys-space-3)` when it is exactly on the scale. */
export function spaceToken(value: string | number): string | undefined {
  const px = typeof value === 'number' ? value
    : /^\d*\.?\d+$/.test(value) ? parseFloat(value) // React style numbers are px
    : /^(\d*\.?\d+)px$/.test(value) ? parseFloat(value)
    : /^(\d*\.?\d+)rem$/.test(value) ? parseFloat(value) * 16 : NaN;
  const step = SPACE_PX[String(px)];
  return step === undefined ? undefined : `var(--void-sys-space-${step})`;
}

/** Every length in a value mapped onto the space scale (`'8px 12px'` → two vars), or undefined if any length is off-scale. */
export function spaceValue(value: string | number): string | undefined {
  if (typeof value === 'number') return spaceToken(value);
  let ok = true;
  const out = value.replace(/(?<![\w.-])\d*\.?\d+(?:px|rem)\b/g, (m) => (parseFloat(m) === 0 ? m : spaceToken(m) ?? ((ok = false), m)));
  return ok && out !== value ? out : undefined;
}
