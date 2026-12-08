#!/usr/bin/env bun
// @void-ds/lint · check-refs (SPEC §9.4, fixes A3).
//
//   bun packages/lint/check-refs.ts --css <dir> [--src <dir> …]
//
// Fails when:
//   - a var(--void-*) in CSS / TS / TSX does not resolve to a token
//     (packages/tokens/dist/json/tokens.json) or to a component variable
//     declared somewhere in the scanned CSS;
//   - a private --_void-* variable is set but never registered with @property,
//     or is set outside the scanned CSS (components only);
//   - a component selector does not target a .void-* class or a data attribute;
//   - !important appears without the sanctioned "lint-allow" comment.

import { parseArgs } from 'node:util';
import { relative, resolve } from 'node:path';

const { values } = parseArgs({ args: Bun.argv.slice(2), options: { css: { type: 'string', multiple: true, default: [] }, src: { type: 'string', multiple: true, default: [] } } });
const root = resolve(import.meta.dir, '../..');
const tokensJson = resolve(root, 'packages/tokens/dist/json/tokens.json');
if (!(await Bun.file(tokensJson).exists())) throw new Error('build @void-ds/tokens first (dist/json/tokens.json missing)');
const tj = JSON.parse(await Bun.file(tokensJson).text());
const tokens = new Set<string>([...tj.global.map((t: { name: string }) => t.name), ...Object.values<any>(tj.brands).flatMap((b) => b.tokens.map((t: { name: string }) => t.name))]);

const files = async (dirs: string[], glob: string) =>
  (await Promise.all(dirs.map(async (d) => [...new Bun.Glob(glob).scanSync(resolve(d))].sort().map((f) => resolve(d, f))))).flat();

const cssFiles = await files(values.css!, '**/*.css');
const srcFiles = await files(values.src!, '**/*.{ts,tsx}');
const errors: string[] = [];
const where = (f: string, i: number, text: string) => `${relative(root, f)}:${text.slice(0, i).split('\n').length}`;

const declared = new Set<string>(), registered = new Set<string>();
const texts = new Map<string, string>();
for (const f of cssFiles) {
  const t = (await Bun.file(f).text());
  texts.set(f, t);
  for (const m of t.matchAll(/(--_?void-[a-z0-9-]+)\s*:/g)) declared.add(m[1]!);
  for (const m of t.matchAll(/@property\s+(--_void-[a-z0-9-]+)/g)) registered.add(m[1]!);
}

for (const [f, raw] of texts) {
  const t = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')); // keep line numbers
  for (const m of t.matchAll(/var\((--void-[a-z0-9-]+)/g))
    if (!tokens.has(m[1]!) && !declared.has(m[1]!)) errors.push(`${where(f, m.index!, t)} unresolved ${m[1]}`);
  for (const m of t.matchAll(/(--_void-[a-z0-9-]+)\s*:/g))
    if (!registered.has(m[1]!)) errors.push(`${where(f, m.index!, t)} private ${m[1]} is not registered with @property`);
  for (const m of raw.matchAll(/!important/g)) {
    const line = raw.slice(raw.lastIndexOf('\n', m.index) + 1, raw.indexOf('\n', m.index));
    if (!line.includes('lint-allow')) errors.push(`${where(f, m.index!, raw)} !important without a lint-allow comment`);
  }
  // selector prefix (components only; reset/base style elements on purpose)
  if (/\/components\//.test(f)) {
    for (const m of t.matchAll(/(^|[}\n])\s*([^{}@;]+?)\s*\{/g)) {
      const sel = m[2]!.trim();
      if (!sel || /^(from|to|\d+%)/.test(sel)) continue; // keyframe steps
      for (const part of sel.split(/,(?![^()]*\))/)) {
        const p = part.trim();
        if (!/\.void-|\[data-/.test(p)) errors.push(`${where(f, m.index!, t)} selector "${p}" does not target .void-* or [data-*]`);
      }
    }
  }
}

for (const f of srcFiles) {
  const t = await Bun.file(f).text();
  for (const m of t.matchAll(/var\((--void-[a-z0-9-]+)/g))
    if (!tokens.has(m[1]!) && !declared.has(m[1]!)) errors.push(`${where(f, m.index!, t)} unresolved ${m[1]}`);
  for (const m of t.matchAll(/['"`](--_void-[a-z0-9-]+)/g)) errors.push(`${where(f, m.index!, t)} private ${m[1]} must not be set outside @void-ds/css`);
}

if (errors.length) {
  console.error(`✗ check:refs (${errors.length})\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ check:refs ${cssFiles.length} CSS + ${srcFiles.length} TS files · ${tokens.size} tokens · ${declared.size} declared vars`);
