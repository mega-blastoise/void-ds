// Contrast gate (SPEC §5.3). Every brand × mode is checked against these pairs.
// A pair below its target fails the build. Translucent roles are composited
// over the brand's surface-0, which is what the eye (and WCAG) sees.

import { composite, contrast, evaluate, hex, type Lab, type Mode } from './color.ts';
import { STATUS } from './expand.ts';

export interface Pair { fg: string; bg: string; min: number; label: string }

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export const PAIRS: Pair[] = [
  { fg: 'text', bg: 'surface-0', min: 4.5, label: 'Body text / canvas' },
  { fg: 'text-muted', bg: 'surface-raised', min: 4.5, label: 'Muted text / card' },
  { fg: 'text-muted', bg: 'surface-overlay', min: 4.5, label: 'Muted text / menu, dialog' },
  { fg: 'text-muted', bg: 'fill-hover', min: 4.5, label: 'Nav count / active item' },
  { fg: 'text-subtle', bg: 'field', min: 4.5, label: 'Placeholder / input' },
  { fg: 'accent', bg: 'surface-0', min: 4.5, label: 'Link / canvas' },
  { fg: 'accent-fg', bg: 'accent', min: 4.5, label: 'Label / primary button' },
  { fg: 'accent-fg', bg: 'accent-hover', min: 4.5, label: 'Label / primary hover' },
  { fg: 'accent', bg: 'accent-muted', min: 4.5, label: 'Label / soft button hover' },
  { fg: 'secondary-fg', bg: 'secondary', min: 4.5, label: 'Label / secondary role' },
  { fg: 'code-fg', bg: 'surface-2', min: 4.5, label: 'Inline code' },
  ...STATUS.map((s) => ({ fg: `${s}-fg`, bg: `${s}-wash`, min: 4.5, label: `${cap(s)} alert, badge` })),
  ...STATUS.map((s) => ({ fg: `${s}-on`, bg: s, min: 4.5, label: `${cap(s)} solid badge, button` })),
  { fg: 'danger-on', bg: 'danger-hover', min: 4.5, label: 'Danger button hover' },
  { fg: 'danger-fg', bg: 'danger-muted', min: 4.5, label: 'Soft danger hover' },
  { fg: 'border-strong', bg: 'surface-0', min: 3, label: 'Strong border (non-text)' },
  { fg: 'focus', bg: 'surface-0', min: 3, label: 'Focus ring (non-text)' },
  { fg: 'focus', bg: 'surface-overlay', min: 3, label: 'Focus ring in overlays' },
];

export interface PairResult extends Pair { mode: Mode; ratio: number; pass: boolean; fgHex: string; bgHex: string }

/** `lookup` maps a custom-property name to its declaration value. */
export function checkContrast(lookup: (name: string) => string | undefined, pairs: Pair[] = PAIRS): PairResult[] {
  const out: PairResult[] = [];
  for (const mode of ['light', 'dark'] as const) {
    const role = (r: string): Lab => evaluate(`var(--void-sys-color-${r})`, mode, lookup);
    const canvas = role('surface-0');
    const solid: Lab = { ...canvas, alpha: 1 };
    for (const p of pairs) {
      const bg = composite(role(p.bg), solid);
      const bgLab = role(p.bg);
      // fg sits on the (composited) bg
      const bgOpaque = composite(bgLab, solid);
      const fgTop = role(p.fg);
      const fg = fgTop.alpha >= 1 ? composite(fgTop, solid) : blend(fgTop, bgOpaque);
      const ratio = contrast(fg, bg);
      out.push({ ...p, mode, ratio, pass: ratio >= p.min, fgHex: hex(fg), bgHex: hex(bg) });
    }
  }
  return out;
}

function blend(top: Lab, base: [number, number, number]): [number, number, number] {
  const t = composite({ ...top, alpha: 1 }, { L: 0, a: 0, b: 0, alpha: 1 });
  return t.map((v, i) => Math.round(v * top.alpha + base[i]! * (1 - top.alpha))) as [number, number, number];
}
