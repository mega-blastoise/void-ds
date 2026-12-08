// @void-ds/tokens build (SPEC §5.6, §10.1).
//
//   bun run build            all outputs + contrast gate + check:refs
//   bun build.ts --check     the gates only; writes nothing (safe to run while
//                            other packages read dist/)
//
// Sources: src/global/*.tokens.json (brand-independent) and src/brands/*.tokens.json.
// Fails (exit 1) if any brand × mode contrast pair or tier/vocabulary rule fails.

import { $ } from 'bun';
import { mkdir, rm } from 'node:fs/promises';
import { checkRefs } from './lib/checks.ts';
import { checkContrast } from './lib/contrast.ts';
import { loadBrand, lookupFor, readJson, type LoadedBrand } from './lib/pipeline.ts';
import { brandBlock, brandCss, globalCss } from './lib/render.ts';
import { evaluate, hex, toSrgb8 } from './lib/color.ts';
import { jsonOutput, manifest, moduleSource, resolvedOutput } from './lib/outputs.ts';

const here = (p: string) => new URL(p, import.meta.url).pathname;
const pkg = JSON.parse(await Bun.file(here('package.json')).text()) as { version: string };

export async function loadAll(): Promise<LoadedBrand[]> {
  const globals = [await readJson(here('src/global/ref.tokens.json')), await readJson(here('src/global/sys.tokens.json'))];
  const files = [...new Bun.Glob('src/brands/*.tokens.json').scanSync(here('.'))].sort();
  const brands = await Promise.all(files.map(async (f) => loadBrand(await readJson(here(f)), globals)));
  // default brand first, then declared order, then id
  return brands.sort((a, b) =>
    Number(!!b.meta.default) - Number(!!a.meta.default) ||
    (a.meta.order ?? 99) - (b.meta.order ?? 99) ||
    a.meta.id.localeCompare(b.meta.id));
}

async function main() {
  const t0 = performance.now();
  const brands = await loadAll();
  const def = brands[0]!;
  if (!def.meta.default) throw new Error('exactly one brand must set "default": true');
  if (brands.filter((b) => b.meta.default).length > 1) throw new Error('more than one default brand');

  // ── Gates ──────────────────────────────────────────────────────────────
  let failed = false;
  const refErrors = brands.flatMap((b) => checkRefs(b.all).map((e) => `${b.meta.id}: ${e}`));
  if (refErrors.length) { failed = true; console.error(`✗ check:refs\n  ${[...new Set(refErrors)].join('\n  ')}`); }
  const report: Record<string, unknown> = {};
  for (const b of brands) {
    const results = checkContrast(lookupFor(b));
    report[b.meta.id] = results;
    const bad = results.filter((r) => !r.pass);
    const score = (m: string) => `${results.filter((r) => r.mode === m && r.pass).length}/${results.filter((r) => r.mode === m).length}`;
    console.log(`${bad.length ? '✗' : '✓'} contrast ${b.meta.id.padEnd(10)} light ${score('light')} · dark ${score('dark')}`);
    for (const r of bad) console.error(`    ${r.mode} ${r.label} (${r.fg} / ${r.bg}) ${r.ratio.toFixed(2)} < ${r.min}`);
    if (bad.length) failed = true;
  }
  if (failed) process.exit(1);
  if (process.argv.includes('--check')) return;

  // ── CSS ────────────────────────────────────────────────────────────────
  await rm(here('dist'), { recursive: true, force: true });
  await mkdir(here('dist/css/brands'), { recursive: true });
  const core = globalCss(def.renderer, def.globals, { id: def.meta.id, tokens: def.brand });
  await Bun.write(here('dist/css/void.css'), core);
  for (const b of brands) await Bun.write(here(`dist/css/brands/${b.meta.id}.css`), brandCss(b.renderer, b.meta.id, b.meta.name, b.brand));
  const others = brands.slice(1).map((b) => brandBlock(b.renderer, b.meta.id, b.brand, false)).join('\n\n');
  await Bun.write(here('dist/css/all.css'), `${core}\n@layer void.themes {\n${others}\n}\n`);

  // ── Theme script ───────────────────────────────────────────────────────
  const minified = (await Bun.build({ entrypoints: [here('src/theme-script.js')], minify: true, target: 'browser' })).outputs[0]!;
  const themeScript = (await minified.text()).trim();
  await Bun.write(here('dist/theme-script.js'), themeScript + '\n');

  // ── JS module (bun / node / browser / iife) + types ────────────────────
  await mkdir(here('.generated'), { recursive: true });
  await Bun.write(here('.generated/index.ts'), moduleSource(brands, themeScript));
  await Bun.write(here('.generated/global.ts'), `import * as VoidTokens from './index.ts';\n(globalThis as Record<string, unknown>).VoidTokens = VoidTokens;\n`);
  for (const target of ['bun', 'node', 'browser'] as const) {
    const r = await Bun.build({ entrypoints: [here('.generated/index.ts')], outdir: here(`dist/${target}`), target, format: 'esm', sourcemap: 'linked' });
    if (!r.success) throw new AggregateError(r.logs, `Bun.build (${target}) failed`);
  }
  const iife = await Bun.build({ entrypoints: [here('.generated/global.ts')], outdir: here('dist/iife'), target: 'browser', format: 'iife', naming: 'void-tokens.js' });
  if (!iife.success) throw new AggregateError(iife.logs, 'Bun.build (iife) failed');
  await $`${here('../../node_modules/.bin/tsc')} -p ${here('tsconfig.build.json')}`.quiet();
  const cli = await Bun.build({ entrypoints: [here('cli.ts')], outdir: here('dist'), target: 'bun', format: 'esm', packages: 'external', naming: 'cli.js' });
  if (!cli.success) throw new AggregateError(cli.logs, 'Bun.build (cli) failed');

  // ── JSON, manifest, report ─────────────────────────────────────────────
  await Bun.write(here('dist/json/tokens.json'), JSON.stringify(jsonOutput(brands), null, 2) + '\n');
  const lookups = new Map(brands.map((b) => [b, lookupFor(b)]));
  const resolved = resolvedOutput(brands, (b, role, mode) => {
    const c = evaluate(`var(--void-sys-color-${role})`, mode, lookups.get(b)!);
    const a = Math.round(c.alpha * 255);
    return hex(toSrgb8(c)) + (a < 255 ? a.toString(16).padStart(2, '0') : '');
  });
  await Bun.write(here('dist/json/resolved.json'), JSON.stringify(resolved, null, 2) + '\n');
  await Bun.write(here('dist/void.tokens.manifest.json'), JSON.stringify(manifest(brands, pkg.version), null, 2) + '\n');
  await Bun.write(here('dist/reports/contrast.json'), JSON.stringify(report, null, 2) + '\n');

  console.log(`✓ @void-ds/tokens built ${brands.length} brands in ${Math.round(performance.now() - t0)}ms`);
}

if (import.meta.main) await main();
