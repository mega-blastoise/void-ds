#!/usr/bin/env bun
// void-tokens: consumer brands for Void DS (SPEC §5.5).
//
//   bunx @void-ds/tokens brand init <id> [--from signal] [--name "My Brand"] [--out <file>]
//   bunx @void-ds/tokens build --brand <file> [--out <dir>]
//   bunx @void-ds/tokens check --brand <file>
//
// A consumer brand is a DTCG file in the same shape as the first-party brands:
// palette inputs ([hue, chroma] per family), role pairs for light/dark, fonts,
// radii, personality and prose. `build` expands it with the same generator,
// runs the same contrast gate and tier checks, and writes <id>.css scoped to
// [data-void-brand="<id>"]. Load it after @void-ds/tokens/css.

import { parseArgs } from 'node:util';
import { basename, dirname, join, resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { checkRefs } from './lib/checks.ts';
import { checkContrast, type PairResult } from './lib/contrast.ts';
import { loadBrand, lookupFor, readJson } from './lib/pipeline.ts';
import { brandCss } from './lib/render.ts';

// Works from the package root (cli.ts) and from dist/ (dist/cli.js).
const here = new URL('.', import.meta.url).pathname;
const pkgRoot = basename(here.replace(/\/$/, '')) === 'dist' ? resolve(here, '..') : here;
const srcPath = (p: string) => join(pkgRoot, 'src', p);

const USAGE = `void-tokens — Void DS consumer brands

  brand init <id> [--from signal|neon|editorial] [--name "Name"] [--out <file>]
      Scaffold a brand file from a first-party brand.
  build --brand <file> [--out <dir>]
      Expand, gate (contrast + tiers) and emit <id>.css.
  check --brand <file>
      Run the gates only.`;

const { positionals, values } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    from: { type: 'string', default: 'signal' },
    name: { type: 'string' },
    out: { type: 'string' },
    brand: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

async function globals() {
  return [await readJson(srcPath('global/ref.tokens.json')), await readJson(srcPath('global/sys.tokens.json'))];
}

function printContrast(id: string, results: PairResult[]): boolean {
  const bad = results.filter((r) => !r.pass);
  const score = (m: string) => `${results.filter((r) => r.mode === m && r.pass).length}/${results.filter((r) => r.mode === m).length}`;
  console.log(`${bad.length ? '✗' : '✓'} contrast ${id}: light ${score('light')} · dark ${score('dark')}`);
  for (const r of bad) console.error(`    ${r.mode} ${r.label} (${r.fg} / ${r.bg}) ${r.ratio.toFixed(2)} < ${r.min}`);
  return bad.length === 0;
}

async function gate(file: string) {
  const b = await loadBrand(await readJson(resolve(file)), await globals());
  if (b.meta.default) throw new Error(`consumer brands must not set "default": true`);
  const refErrors = checkRefs(b.all);
  for (const e of refErrors) console.error(`✗ ${e}`);
  const ok = printContrast(b.meta.id, checkContrast(lookupFor(b))) && refErrors.length === 0;
  return { b, ok };
}

async function main() {
  const [cmd, sub, arg] = positionals;
  if (values.help || !cmd) return console.log(USAGE);

  if (cmd === 'brand' && sub === 'init') {
    if (!arg || !/^[a-z][a-z0-9-]*$/.test(arg)) throw new Error('brand id must be kebab-case, e.g. "nebula"');
    const from = await readJson(srcPath(`brands/${values.from}.tokens.json`));
    const meta = (from.$extensions as any)['dev.void-ds'].brand;
    Object.assign(meta, { id: arg, name: values.name ?? arg[0]!.toUpperCase() + arg.slice(1), default: false, source: `scaffolded from ${values.from}`, changes: [] });
    delete meta.order;
    delete meta.letter;
    from.$description = `${meta.name}: describe the brand in one line.`;
    const out = resolve(values.out ?? `${arg}.tokens.json`);
    if (await Bun.file(out).exists()) throw new Error(`${out} already exists`);
    await Bun.write(out, JSON.stringify(from, null, 2) + '\n');
    console.log(`✓ wrote ${out}\n  Edit ref.color (hue/chroma) and sys.color roles, then: bunx @void-ds/tokens build --brand ${basename(out)}`);
    return;
  }

  if (cmd === 'build' || cmd === 'check') {
    if (!values.brand) throw new Error(`${cmd} needs --brand <file>`);
    const { b, ok } = await gate(values.brand);
    if (!ok) process.exit(1);
    if (cmd === 'check') return;
    const outDir = resolve(values.out ?? dirname(resolve(values.brand)));
    await mkdir(outDir, { recursive: true });
    const cssFile = join(outDir, `${b.meta.id}.css`);
    await Bun.write(cssFile, brandCss(b.renderer, b.meta.id, b.meta.name, b.brand));
    console.log(`✓ wrote ${cssFile}\n  Load it after @void-ds/tokens/css and set data-void-brand="${b.meta.id}".`);
    return;
  }

  console.error(USAGE);
  process.exit(2);
}

try {
  await main();
} catch (e) {
  console.error(`✗ ${(e as Error).message}`);
  process.exit(1);
}
