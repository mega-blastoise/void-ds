// @void-ds/react build (SPEC §7.2, §10.1).
//
// Modules are preserved (every source file is a Bun.build entry; relative
// imports stay external) rather than bundled with code splitting, which moves
// component code into shared chunks and loses per-module 'use client'
// directives that React Server Components rely on. Each output module keeps its
// own directive (hoisted to the top); relative imports are rewritten to explicit
// .js paths for Node ESM. Outputs:
//   dist/{bun,node,browser}/**   ESM JS (identical: no platform-specific code)
//   dist/types/**                declarations (tsc)
//   dist/void.manifest.json      component manifest (SPEC §9.1) + JSON Schema

import { $ } from 'bun';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

const root = new URL('.', import.meta.url).pathname;
const src = join(root, 'src');
const pkg = JSON.parse(await Bun.file(join(root, 'package.json')).text()) as { version: string };

await $`bun ${join(root, 'scripts/gen-css-vars.ts')}`.quiet();
await rm(join(root, 'dist'), { recursive: true, force: true });

const files = [...new Bun.Glob('**/*.{ts,tsx}').scanSync(src)].sort().filter((f) => !/\.(test|stories)\.tsx?$/.test(f));
const exists = (p: string) => Bun.file(p).size > 0 || false;

/** './Button' | '../Spinner' → './Button.js' | '../Spinner/index.js' */
function rewrite(spec: string, from: string): string {
  if (!spec.startsWith('.')) return spec;
  const base = resolve(dirname(from), spec);
  for (const [cand, out] of [[`${base}.ts`, `${spec}.js`], [`${base}.tsx`, `${spec}.js`], [join(base, 'index.ts'), `${spec}/index.js`], [join(base, 'index.tsx'), `${spec}/index.js`]] as const) {
    if (exists(cand)) return out;
  }
  throw new Error(`${relative(root, from)}: cannot resolve ${spec}`);
}
const SPEC = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\2/g;
const rewriteAll = (code: string, from: string) => code.replace(SPEC, (_, pre, q, s) => `${pre}${q}${rewrite(s, from)}${q}`);

// Preserve modules: every source file is an entry and relative imports stay external.
const externalizeRelative: Bun.BunPlugin = {
  name: 'externalize-relative',
  setup(b) {
    b.onResolve({ filter: /^\.\.?\// }, (a) => (a.importer && a.kind !== 'entry-point-build' ? { path: a.path, external: true } : undefined));
  },
};
// .tsx → Bun.build (production react/jsx-runtime). .ts → Bun.Transpiler: Bun.build
// drops the import half of `export { x } from './external'` re-exports (barrels).
const tsTranspiler = new Bun.Transpiler({ loader: 'ts', target: 'browser' });
const outputs: { rel: string; srcFile: string; code: string }[] = [];
for (const f of files.filter((f) => f.endsWith('.ts'))) {
  outputs.push({ rel: f.replace(/\.ts$/, '.js'), srcFile: join(src, f), code: tsTranspiler.transformSync(await Bun.file(join(src, f)).text()) });
}
const result = await Bun.build({
  entrypoints: files.filter((f) => f.endsWith('.tsx')).map((f) => join(src, f)),
  root: src,
  target: 'browser',
  format: 'esm',
  packages: 'external',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [externalizeRelative],
});
if (!result.success) throw new AggregateError(result.logs, 'Bun.build (react) failed');
for (const out of result.outputs) {
  const rel = relative('.', out.path).replace(/^\.\//, ''); // e.g. components/Button/Button.js
  const srcFile = files.map((f) => join(src, f)).find((f) => relative(src, f).replace(/\.tsx?$/, '.js') === rel);
  if (!srcFile) throw new Error(`unmatched output ${out.path}`);
  outputs.push({ rel, srcFile, code: await out.text() });
}
let clientModules = 0;
for (const { rel, srcFile, code } of outputs) {
  let js = rewriteAll(code, srcFile);
  if (/^\s*['"]use client['"]/.test(await Bun.file(srcFile).text())) {
    clientModules++;
    js = `'use client';\n${js.replace(/^\s*["']use client["'];?\s*$/m, '')}`; // directive must be the first statement
  }
  for (const target of ['bun', 'node', 'browser']) await Bun.write(join(root, 'dist', target, rel), js);
}

// Declarations, then the same specifier rewrite so node16/nodenext consumers resolve them.
await $`${join(root, '../../node_modules/.bin/tsc')} -p ${join(root, 'tsconfig.build.json')}`;
for (const f of new Bun.Glob('**/*.d.ts').scanSync(join(root, 'dist/types'))) {
  const file = join(root, 'dist/types', f);
  const srcTwin = join(src, f.replace(/\.d\.ts$/, '.ts'));
  const from = exists(srcTwin) ? srcTwin : srcTwin.replace(/\.ts$/, '.tsx');
  await Bun.write(file, rewriteAll(await Bun.file(file).text(), from));
}

// Manifest (SPEC §9.1): every *Meta export, plus the token manifest's theming summary.
const metas: unknown[] = [];
for (const f of [...new Bun.Glob('components/*/*.meta.ts').scanSync(src)].sort()) {
  const mod = await import(join(src, f));
  for (const [k, v] of Object.entries(mod)) if (k.endsWith('Meta')) metas.push(v);
}
const tokensManifest = JSON.parse(await Bun.file(join(root, '../tokens/dist/void.tokens.manifest.json')).text());
const manifest = {
  $schema: './void.manifest.schema.json',
  package: '@void-ds/react',
  version: pkg.version,
  css: '@void-ds/css',
  theming: tokensManifest.theming,
  components: metas.sort((a: any, b: any) => a.name.localeCompare(b.name)),
};
await Bun.write(join(root, 'dist/void.manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await Bun.write(join(root, 'dist/void.manifest.schema.json'), Bun.file(join(root, 'manifest.schema.json')));

console.log(`✓ @void-ds/react built ${files.length} modules (${clientModules} 'use client'), ${metas.length} component manifests`);
