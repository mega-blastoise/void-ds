// Snapshot of everything the rules need to know about Void DS, written to
// .generated/data.json and bundled into dist so the published package is
// self-contained (it never reads the monorepo or @void-ds/knowledge at runtime).
//
//   tokens         every --void-* token name (global + all brands)
//   componentVars  public --void-<component>-* variables (from @void-ds/react's generated list)
//   exports        @void-ds/react's runtime exports
//   components     enum props (manifest `values`) per component, and which take `tone`
//   rules          id → level, text, fix (from @void-ds/knowledge rules v2)
//   space          px → sys space step, for the spacing autofix

import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { RULES } from '@void-ds/knowledge';

const root = join(import.meta.dir, '..');
const repo = join(root, '../..');
const read = async (p: string) => JSON.parse(await Bun.file(join(repo, p)).text());

const tj = await read('packages/tokens/dist/json/tokens.json');
const tokens = new Set<string>([
  ...tj.global.map((t: { name: string }) => t.name),
  ...Object.values<{ tokens: { name: string }[] }>(tj.brands).flatMap((b) => b.tokens.map((t) => t.name)),
]);

const varsSrc = await Bun.file(join(repo, 'packages/react/src/generated/css-vars.ts')).text();
// public component vars (typed list) + every other public var void.css declares (e.g. --void-tone-*)
const cssSrc = await Bun.file(join(repo, 'packages/css/dist/void.css')).text();
const componentVars = [
  ...new Set([...varsSrc.matchAll(/"(--void-[a-z0-9-]+)"/g), ...cssSrc.matchAll(/(--void-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!)),
].filter((v) => !tokens.has(v)).sort();

const react = await import(join(repo, 'packages/react/dist/browser/index.js'));
const exports = Object.keys(react).filter((k) => /^[A-Z]/.test(k) && !k.endsWith('Meta')).sort();

const manifest = await read('packages/react/dist/void.manifest.json');
const components: Record<string, { enums: Record<string, string[]>; tone: boolean }> = {};
for (const c of manifest.components as { name: string; props: Record<string, { values?: string[] }> }[]) {
  const enums: Record<string, string[]> = {};
  for (const [p, d] of Object.entries(c.props)) if (d.values?.length) enums[p] = d.values;
  components[c.name] = { enums, tone: 'tone' in c.props };
}

const rules = Object.fromEntries(
  RULES.filter((r: (typeof RULES)[number]) => !r.deprecated).map((r: (typeof RULES)[number]) => [r.id, { level: r.level, text: r.text, fix: r.fix ?? null }]),
);

// --void-ref-space-N is N × 0.25rem (4px at the default root size).
const space: Record<string, number> = {};
for (const t of tj.global as { name: string; value: string }[]) {
  const m = /^--void-ref-space-(\d+)$/.exec(t.name);
  if (m && m[1] !== '0') space[String(parseFloat(t.value) * 16)] = Number(m[1]);
}

await mkdir(join(root, '.generated'), { recursive: true });
await Bun.write(
  join(root, '.generated/data.json'),
  JSON.stringify({ tokens: [...tokens].sort(), componentVars, exports, components, rules, space }, null, 1) + '\n',
);
console.log(`✓ lint data: ${tokens.size} tokens · ${componentVars.length} component vars · ${exports.length} exports · ${Object.keys(rules).length} rules`);
