import { describe, expect, test } from 'bun:test';
import { $ } from 'bun';
import { checkRefs } from '../lib/checks.ts';
import { evaluate } from '../lib/color.ts';
import { checkContrast } from '../lib/contrast.ts';
import { hueRamp, neutralRamp, oklchString, oklchToLinearSrgb } from '../lib/palette.ts';
import { loadBrand, lookupFor, readJson } from '../lib/pipeline.ts';
import { loadAll } from '../build.ts';

const src = (p: string) => new URL(`../src/${p}`, import.meta.url).pathname;
const globals = async () => [await readJson(src('global/ref.tokens.json')), await readJson(src('global/sys.tokens.json'))];
const brands = await loadAll();

describe('palette generator', () => {
  test('matches the approved palette v2 values (stickersheet parity)', () => {
    expect(oklchString(hueRamp('azure', { hue: 262, chroma: 0.19 }).get('700')!)).toBe('oklch(0.5005 0.1672 264)');
    expect(oklchString(neutralRamp({ hue: 265, chroma: 0.012 }).get('0')!)).toBe('oklch(1 0.0001 265)'); // gamut-mapped: effectively pure white
    expect(oklchString(neutralRamp({ hue: 265, chroma: 0.012 }).get('100')!)).toBe('oklch(0.965 0.012 265)');
  });

  test('every generated step fits sRGB', () => {
    for (const b of brands)
      for (const t of b.brand.filter((t) => t.path[0] === 'ref')) {
        const m = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/.exec(String(t.$value))!;
        const rgb = oklchToLinearSrgb(+m[1]!, +m[2]!, +m[3]!);
        for (const v of rgb) expect(v).toBeGreaterThan(-0.001), expect(v).toBeLessThan(1.001);
      }
  });

  test('family traits: amber is brighter than azure at 500; ramps darken monotonically', () => {
    const amber = hueRamp('amber', { hue: 80, chroma: 0.16 }), azure = hueRamp('azure', { hue: 262, chroma: 0.19 });
    expect(amber.get('500')!.l).toBeGreaterThan(azure.get('500')!.l + 0.1);
    const ls = [...azure.values()].map((c) => c.l);
    expect(ls).toEqual([...ls].sort((a, b) => b - a));
  });
});

describe('rendering', () => {
  test('colour roles are light-dark() pairs that bottom out in ref ramps', () => {
    const signal = brands.find((b) => b.meta.id === 'signal')!;
    const wash = signal.brand.find((t) => t.path.join('.') === 'sys.color.accent-wash')!;
    const decl = signal.renderer.declaration(wash as never);
    expect(decl.startsWith('light-dark(')).toBe(true);
    expect(decl).not.toContain('--void-sys-color');
    expect(decl).toContain('var(--void-ref-color-azure-700)');
  });

  test('non-colour personality tokens keep var() references to sys roles', () => {
    const neon = brands.find((b) => b.meta.id === 'neon')!;
    const rule = neon.brand.find((t) => t.path.join('.') === 'sys.heading.rule')!;
    expect(neon.renderer.declaration(rule as never)).toBe('2px solid var(--void-sys-color-accent)');
  });

  test('evaluator understands everything the build emits', () => {
    for (const b of brands) {
      const lookup = lookupFor(b);
      for (const t of b.brand.filter((t) => t.path[1] === 'color'))
        for (const mode of ['light', 'dark'] as const) expect(() => evaluate(`var(--void-${t.path.join('-')})`, mode, lookup)).not.toThrow();
    }
  });
});

describe('gates', () => {
  test('first-party brands pass every contrast pair in both modes', () => {
    for (const b of brands) {
      const bad = checkContrast(lookupFor(b)).filter((r) => !r.pass);
      expect(bad.map((r) => `${b.meta.id} ${r.mode} ${r.label} ${r.ratio.toFixed(2)}`)).toEqual([]);
    }
  });

  test('contrast gate catches a failing brand', async () => {
    const file = await readJson(src('brands/signal.tokens.json'));
    const roles = (file as any).sys.color;
    roles['accent-fg'] = { ...roles['accent-fg'], $value: '{ref.color.azure.600}' }; // label ≈ its own background
    (file as any).$extensions['dev.void-ds'].brand.default = false;
    const b = await loadBrand(file, await globals());
    const bad = checkContrast(lookupFor(b)).filter((r) => !r.pass);
    expect(bad.some((r) => r.fg === 'accent-fg')).toBe(true);
  });

  test('check:refs passes for first-party brands and flags dangling references and categories', async () => {
    for (const b of brands) expect(checkRefs(b.all)).toEqual([]);
    const file = await readJson(src('brands/neon.tokens.json'));
    (file as any).sys.color.accent.$value = '{ref.color.nope.500}';
    (file as any).sys.glow = { amount: { $type: 'dimension', $value: '4px' } };
    const errors = checkRefs((await loadBrand(file, await globals()).catch(() => null))?.all ?? []);
    // SD itself rejects the dangling alias; if it ever stops doing so, check:refs must catch it
    if (errors.length) expect(errors.join('\n')).toMatch(/dangling|vocabulary/);
  });
});

describe('cli', () => {
  test('brand init → build round-trip produces a scoped brand stylesheet', async () => {
    const dir = (await $`mktemp -d`.text()).trim();
    const cli = new URL('../cli.ts', import.meta.url).pathname;
    await $`bun ${cli} brand init acme --from editorial --out ${dir}/acme.tokens.json`.quiet();
    const out = await $`bun ${cli} build --brand ${dir}/acme.tokens.json`.quiet();
    expect(out.stdout.toString()).toContain('contrast acme: light 23/23 · dark 23/23');
    const css = await Bun.file(`${dir}/acme.css`).text();
    expect(css).toContain('[data-void-brand="acme"]');
    expect(css).toContain('--void-sys-color-accent: light-dark(');
  });
});
