// WCAG contrast with the tokens gate's compositing: translucent roles are mixed
// over the brand's page (surface-0) in 8-bit sRGB, and a translucent foreground
// over its (composited) background.
import { DATA, type Mode } from "./data";

type RGBA = [number, number, number, number];
type RGB = [number, number, number];

export function parseColor(s: string): RGBA | undefined {
  const v = s.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(v)?.[1];
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    const n = (i: number) => Number.parseInt(full.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), full.length === 8 ? n(6) / 255 : 1];
  }
  const rgb =
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/.exec(
      v,
    );
  if (rgb) {
    const a =
      rgb[4] === undefined
        ? 1
        : rgb[4].endsWith("%")
          ? Number.parseFloat(rgb[4]) / 100
          : Number(rgb[4]);
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), a];
  }
  if (v === "white") return [255, 255, 255, 1];
  if (v === "black") return [0, 0, 0, 1];
  return undefined;
}

/** `accent`, `--void-sys-color-accent` or `var(--void-sys-color-accent)` → role name. */
export const roleName = (s: string) =>
  s
    .trim()
    .replace(/^var\((.*)\)$/, "$1")
    .replace(/^--void-sys-color-/, "");
export const roles = (brand: string, mode: Mode) =>
  Object.keys(DATA.colors[brand]?.[mode] ?? {});

export interface Resolved {
  input: string;
  role?: string;
  rgba: RGBA;
  hex: string;
}
export function resolve(
  input: string,
  brand: string,
  mode: Mode,
): Resolved | undefined {
  const role = roleName(input);
  const fromRole = DATA.colors[brand]?.[mode]?.[role];
  const rgba = parseColor(fromRole ?? input);
  return rgba
    ? { input, ...(fromRole ? { role } : {}), rgba, hex: hexOf(rgba) }
    : undefined;
}

const over = (top: RGBA, base: RGB): RGB =>
  top
    .slice(0, 3)
    .map((v, i) => Math.round(v * top[3] + base[i]! * (1 - top[3]))) as RGB;
const hexOf = (c: RGBA | RGB) =>
  "#" +
  c
    .slice(0, 3)
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("") +
  (c.length === 4 && c[3] < 1
    ? Math.round(c[3] * 255)
        .toString(16)
        .padStart(2, "0")
    : "");
const lin = (v: number) =>
  (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const lum = ([r, g, b]: RGB) =>
  0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

export function contrast(
  fg: Resolved,
  bg: Resolved,
  brand: string,
  mode: Mode,
) {
  const page = parseColor(DATA.colors[brand]![mode]!["surface-0"]!)!;
  const bgOpaque = over(bg.rgba, page.slice(0, 3) as RGB);
  const fgOpaque = over(fg.rgba, bgOpaque);
  const [a, b] = [lum(fgOpaque), lum(bgOpaque)];
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return {
    ratio: Math.round(ratio * 100) / 100,
    fgHex: hexOf(fgOpaque),
    bgHex: hexOf(bgOpaque),
    aa: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaa: ratio >= 7,
  };
}
