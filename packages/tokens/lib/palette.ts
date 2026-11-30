// Palette generator (SPEC §5.3, Palette v2). Brands author only [hue, chroma]
// (plus optional neutral lightness overrides); this module expands them into
// full OKLCH ramps. Fitted to Tailwind v4's OKLCH palette — see
// docs/research/ui-kit-polish.md §Palette.

/** [step, lightness, chroma-ratio, lift-weight] */
export const HUE_STEPS: ReadonlyArray<readonly [string, number, number, number]> = [
  ['50', 0.971, 0.06, 0.1], ['100', 0.936, 0.14, 0.25], ['200', 0.885, 0.27, 0.35],
  ['300', 0.808, 0.47, 0.55], ['400', 0.712, 0.78, 0.9], ['500', 0.645, 0.96, 1],
  ['600', 0.578, 1, 0.8], ['700', 0.508, 0.88, 0.5], ['800', 0.446, 0.73, 0.3],
  ['900', 0.396, 0.58, 0.2], ['950', 0.27, 0.38, 0.1],
];

/** [step, lightness] */
export const NEUTRAL_STEPS: ReadonlyArray<readonly [string, number]> = [
  ['0', 1], ['50', 0.985], ['100', 0.965], ['200', 0.925], ['300', 0.87], ['400', 0.71],
  ['500', 0.58], ['600', 0.46], ['700', 0.36], ['800', 0.27], ['900', 0.215], ['950', 0.175], ['1000', 0.135],
];

export interface HueTraits {
  /** Added to L at full lift-weight (yellow/green families are brighter mid-ramp). */
  lift?: number;
  /** Total hue rotation in degrees from step 50 to 950. */
  drift?: number;
}

/** Default traits per family name. A ramp can override them in its own spec. */
export const HUE_TRAITS: Readonly<Record<string, HueTraits>> = {
  amber: { lift: 0.12, drift: -36 }, orange: { lift: 0.06, drift: -16 }, green: { lift: 0.07, drift: -4 },
  sky: { lift: 0.04, drift: 8 }, azure: { lift: -0.015, drift: 10 }, violet: { lift: -0.03, drift: 0 },
  rose: { lift: 0, drift: 6 }, red: { lift: -0.01, drift: -6 },
};

export interface RampSpec extends HueTraits { hue: number; chroma: number }
export interface NeutralSpec { hue: number; chroma: number; lightness?: Record<string, number> }
export interface Oklch { l: number; c: number; h: number; alpha?: number }

export const fmt = (n: number): number => +n.toFixed(4);
export const oklchString = ({ l, c, h }: Oklch): string => `oklch(${fmt(l)} ${fmt(c)} ${fmt(h)})`;

/** OKLCH → linear sRGB (Björn Ottosson's OKLab matrices). */
export function oklchToLinearSrgb(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  return oklabToLinearSrgb(L, a, b);
}

export function oklabToLinearSrgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inSrgb = (L: number, C: number, H: number): boolean =>
  oklchToLinearSrgb(L, C, H).every((v) => v >= -0.0005 && v <= 1.0005);

/** Largest chroma ≤ C that fits sRGB at this L and H (bisection). */
export function fitChroma(L: number, C: number, H: number): number {
  if (inSrgb(L, C, H)) return C;
  let lo = 0, hi = C;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inSrgb(L, mid, H)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** One hue family → step → OKLCH. */
export function hueRamp(family: string, spec: RampSpec): Map<string, Oklch> {
  const { lift = 0, drift = 0 } = { ...HUE_TRAITS[family], ...stripUndefined({ lift: spec.lift, drift: spec.drift }) };
  const out = new Map<string, Oklch>();
  HUE_STEPS.forEach(([step, l, k, w], i) => {
    const L = Math.min(0.985, l + lift * w);
    const H = (spec.hue + drift * (i / (HUE_STEPS.length - 1) - 0.5) + 360) % 360;
    out.set(step, { l: L, c: fitChroma(L, spec.chroma * k, H), h: H });
  });
  return out;
}

/** One neutral family → step → OKLCH. Extremes get 40% chroma so white/black stay clean; gamut-mapped like hue ramps (a tinted L=1 white clips, so it maps to pure white). */
export function neutralRamp(spec: NeutralSpec): Map<string, Oklch> {
  const out = new Map<string, Oklch>();
  for (const [step, l] of NEUTRAL_STEPS) {
    const L = spec.lightness?.[step] ?? l;
    const C = L > 0.97 || L < 0.05 ? spec.chroma * 0.4 : spec.chroma;
    out.set(step, { l: L, c: fitChroma(L, C, spec.hue), h: spec.hue });
  }
  return out;
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}
