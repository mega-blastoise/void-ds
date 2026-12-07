// @void-ds/prev build: snapshot pattern intents, bundle the two entries (deps
// external), copy frame.css, write the fragment catalog (fragments.json: id,
// description, tags, JSON Schemas for props / data / interactions, an example)
// and emit declarations with tsc.
import { $ } from 'bun';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';

const here = (p: string) => join(import.meta.dir, p);
await $`bun ${here('scripts/gen-patterns.ts')}`.quiet();
await rm(here('dist'), { recursive: true, force: true });
const r = await Bun.build({
  entrypoints: [here('src/index.tsx'), here('src/server.tsx')],
  outdir: here('dist'),
  target: 'node',
  format: 'esm',
  splitting: true,
  packages: 'external',
  // Production JSX (react/jsx-runtime): jsxDEV only exists in React's development build.
  define: { 'process.env.NODE_ENV': '"production"' },
  naming: { entry: '[name].js', chunk: 'chunks/[name]-[hash].js' },
});
if (!r.success) throw new AggregateError(r.logs, 'Bun.build failed');
await Bun.write(here('dist/frame.css'), Bun.file(here('src/frame.css')));

const { VOID_FRAGMENTS } = await import('./src/fragments');
const schema = (s: z.ZodType) => z.toJSONSchema(s, { io: 'input', unrepresentable: 'any' });
const catalog = VOID_FRAGMENTS.map((f) => ({
  id: f.id,
  name: f.name,
  description: f.description,
  tags: f.tags,
  pattern: f.void.pattern ?? null,
  props: schema(f.void.props),
  data: Object.fromEntries(Object.entries(f.void.data).map(([k, d]) => [k, { source: d.source, required: d.required !== false, schema: schema(d.schema) }])),
  interactions: Object.fromEntries(Object.entries(f.void.interactions).map(([k, s]) => [k, schema(s)])),
  layoutHints: f.layoutHints ?? null,
  example: f.void.example,
}));
await Bun.write(here('dist/fragments.json'), JSON.stringify({ package: '@void-ds/prev', fragments: catalog }, null, 2));

await $`${here('../../node_modules/.bin/tsc')} -p ${here('tsconfig.build.json')}`;
for (const f of new Bun.Glob('**/*.d.ts').scanSync(here('dist/types'))) {
  const p = here(`dist/types/${f}`);
  const src = await Bun.file(p).text();
  await Bun.write(p, src.replace(/(from\s+|import\()(['"])(\.{1,2}\/[^'"]+?)(?<!\.js)\2/g, '$1$2$3.js$2'));
}
console.log(`✓ @void-ds/prev: ${r.outputs.length} files, ${catalog.length} fragments`);
