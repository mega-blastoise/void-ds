// Minimal CSS colour evaluator for the contrast gate. It understands exactly the
// subset the token build emits: oklch(), color-mix(in oklab, …), light-dark(),
// var(--…), transparent / black / white. Anything else throws, so the gate can
// never silently pass an expression it did not understand.

import { oklabToLinearSrgb } from './palette.ts';

export type Mode = 'light' | 'dark';
/** OKLab with straight (non-premultiplied) alpha. */
export interface Lab { L: number; a: number; b: number; alpha: number }
export type Lookup = (varName: string) => string | undefined;

const TRANSPARENT: Lab = { L: 0, a: 0, b: 0, alpha: 0 };
const KEYWORDS: Record<string, Lab> = {
  transparent: TRANSPARENT,
  black: { L: 0, a: 0, b: 0, alpha: 1 },
  white: { L: 1, a: 0, b: 0, alpha: 1 },
};

/** Split on top-level commas. */
function args(s: string): string[] {
  const out: string[] = [];
  let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function fn(expr: string): [string, string] | undefined {
  const m = /^([a-z-]+)\(([\s\S]*)\)$/.exec(expr.trim());
  return m ? [m[1]!, m[2]!] : undefined;
}

export function evaluate(expr: string, mode: Mode, lookup: Lookup, depth = 0): Lab {
  if (depth > 32) throw new Error(`colour reference cycle near: ${expr}`);
  const e = expr.trim();
  const kw = KEYWORDS[e];
  if (kw) return kw;
  const call = fn(e);
  if (!call) throw new Error(`unsupported colour expression: ${e}`);
  const [name, body] = call;
  switch (name) {
    case 'var': {
      const [ref] = args(body);
      const v = lookup(ref!);
      if (v === undefined) throw new Error(`unknown variable ${ref}`);
      return evaluate(v, mode, lookup, depth + 1);
    }
    case 'light-dark': {
      const [l, d] = args(body);
      return evaluate(mode === 'light' ? l! : d!, mode, lookup, depth + 1);
    }
    case 'oklch': {
      const [main, alpha] = body.split('/').map((s) => s.trim());
      const [L, C, H] = main!.split(/\s+/).map(Number);
      if ([L, C, H].some((n) => n === undefined || Number.isNaN(n))) throw new Error(`bad oklch(): ${e}`);
      const h = ((H as number) * Math.PI) / 180;
      return { L: L as number, a: (C as number) * Math.cos(h), b: (C as number) * Math.sin(h), alpha: alpha ? Number(alpha) : 1 };
    }
    case 'color-mix': {
      const [space, a, b] = args(body);
      if (space !== 'in oklab') throw new Error(`only color-mix(in oklab, …) is supported: ${e}`);
      const parse = (part: string): [string, number | undefined] => {
        const m = /^([\s\S]*?)\s+([\d.]+)%$/.exec(part);
        return m ? [m[1]!, Number(m[2]) / 100] : [part, undefined];
      };
      const [ca, pa] = parse(a!), [cb, pb] = parse(b!);
      const p1 = pa ?? (pb !== undefined ? 1 - pb : 0.5);
      const p2 = pb ?? 1 - p1;
      return mixOklab(evaluate(ca, mode, lookup, depth + 1), p1, evaluate(cb, mode, lookup, depth + 1), p2);
    }
    default:
      throw new Error(`unsupported colour function ${name}(): ${e}`);
  }
}

/** CSS Color 5 color-mix(): premultiplied interpolation in OKLab. */
function mixOklab(x: Lab, p1: number, y: Lab, p2: number): Lab {
  const sum = p1 + p2;
  const w1 = p1 / sum, w2 = p2 / sum, scale = Math.min(sum, 1);
  const alpha = x.alpha * w1 + y.alpha * w2;
  if (alpha === 0) return { ...TRANSPARENT };
  const c = (k: 'L' | 'a' | 'b') => (x[k] * x.alpha * w1 + y[k] * y.alpha * w2) / alpha;
  return { L: c('L'), a: c('a'), b: c('b'), alpha: alpha * scale };
}

/** OKLab → 8-bit sRGB, clamped (what a browser paints on an sRGB display). */
export function toSrgb8(c: Lab): [number, number, number] {
  const enc = (v: number) => {
    const x = Math.min(1, Math.max(0, v));
    return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  };
  const [r, g, b] = oklabToLinearSrgb(c.L, c.a, c.b);
  return [enc(r), enc(g), enc(b)];
}

/** Paint `top` over an opaque `base` in sRGB space, as the compositor does. */
export function composite(top: Lab, base: Lab): [number, number, number] {
  const t = toSrgb8(top), b = toSrgb8(base);
  return t.map((v, i) => Math.round(v * top.alpha + b[i]! * (1 - top.alpha))) as [number, number, number];
}

const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]: [number, number, number]): number => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(x: [number, number, number], y: [number, number, number]): number {
  const a = luminance(x), b = luminance(y);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export const hex = (rgb: [number, number, number]): string => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
