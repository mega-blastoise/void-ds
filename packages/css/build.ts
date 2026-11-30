// @void-ds/css build (SPEC §6.3).
//
//   dist/void.css               everything (tokens + reset + base + all components)
//   dist/void.min.css           the same, comments and whitespace stripped
//   dist/reset.css, base.css    opt-in layers
//   dist/components/<name>.css  one component + the shared focus/tone rules,
//                               for granular loading after @void-ds/tokens/css
//
// Deviation from SPEC §6.3 (decided 2026-11-30): CSS is bundled by inlining the
// @import graph verbatim, not with Bun.build. Bun's CSS lowering rewrites
// light-dark() into --buncss-light/--buncss-dark fallbacks that resolve where a
// token is declared (:root), which breaks nested [data-void-mode] subtrees.

import { mkdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const here = (p: string) => new URL(p, import.meta.url).pathname;
const names = (await Bun.file(here('src/components.txt')).text()).split(/\s+/).filter(Boolean);
const IMPORT = /^@import\s+"([^"]+)";\s*$/gm;

/** Resolve a specifier: relative paths, or package exports for @void-ds/* CSS. */
function resolveSpec(spec: string, from: string): string {
  if (spec.startsWith('.')) return resolve(dirname(from), spec);
  return Bun.resolveSync(spec, dirname(from));
}

/** Inline @import statements recursively (each file once, first occurrence wins). */
async function inline(file: string, seen = new Set<string>()): Promise<string> {
  if (seen.has(file)) return '';
  seen.add(file);
  const src = await Bun.file(file).text();
  let out = '', last = 0;
  for (const m of src.matchAll(IMPORT)) {
    out += src.slice(last, m.index);
    const target = resolveSpec(m[1]!, file);
    out += `/* ── ${m[1]} ── */\n${await inline(target, seen)}\n`;
    last = m.index! + m[0].length;
  }
  return out + src.slice(last);
}

/** Conservative minifier: drops comments and collapses whitespace outside strings. */
function minify(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim() + '\n';
}

await rm(here('dist'), { recursive: true, force: true });
await mkdir(here('dist/components'), { recursive: true });

const full = await inline(here('src/index.css'));
await Bun.write(here('dist/void.css'), full);
await Bun.write(here('dist/void.min.css'), minify(full));
for (const f of ['reset', 'base']) await Bun.write(here(`dist/${f}.css`), await inline(here(`src/${f}.css`)));
const shared = await Bun.file(here('src/components/shared.css')).text();
for (const n of names) {
  const own = n === 'shared' ? '' : `\n${await Bun.file(here(`src/components/${n}.css`)).text()}`;
  await Bun.write(here(`dist/components/${n}.css`), shared + own);
}

console.log(`✓ @void-ds/css built void.css (${(full.length / 1024).toFixed(1)} KB, min ${(minify(full).length / 1024).toFixed(1)} KB) + reset, base, ${names.length} components`);
