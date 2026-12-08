// @void-ds/elements build (SPEC §8.2, §9.1).
//   dist/{bun,node,browser}/index.js + elements/<name>.js  (modules preserved)
//   dist/types/**                                          declarations
//   custom-elements.json                                   Custom Elements Manifest (schema 2.1)
import { $ } from 'bun';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('.', import.meta.url).pathname;
const src = join(root, 'src');
const entries = [join(src, 'index.ts'), ...[...new Bun.Glob('elements/*.ts').scanSync(src)].sort().filter((f) => !f.endsWith('.test.ts') && !f.endsWith('.stories.ts')).map((f) => join(src, f))];
await rm(join(root, 'dist'), { recursive: true, force: true });
// Modules are preserved (one output per source file): Bun.build's code splitting
// drops the import half of barrel re-exports (same bug as in @void-ds/react).
const transpiler = new Bun.Transpiler({ loader: 'ts', target: 'browser' });
const exists = (p: string) => Bun.file(p).size > 0;
const SPEC = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\2/g;
const rewrite = (code: string, from: string) =>
  code.replace(SPEC, (_m, pre, q, spec: string) => {
    const base = join(from, '..', spec);
    const out = exists(`${base}.ts`) ? `${spec}.js` : exists(join(base, 'index.ts')) ? `${spec}/index.js` : null;
    if (!out) throw new Error(`${from}: cannot resolve ${spec}`);
    return `${pre}${q}${out}${q}`;
  });
const sources = [...new Bun.Glob('**/*.ts').scanSync(src)].sort().filter((f) => !/\.(test|stories)\.ts$/.test(f));
for (const f of sources) {
  const js = rewrite(transpiler.transformSync(await Bun.file(join(src, f)).text()), join(src, f));
  for (const target of ['bun', 'node', 'browser']) await Bun.write(join(root, 'dist', target, f.replace(/\.ts$/, '.js')), js);
}
await $`${join(root, '../../node_modules/.bin/tsc')} -p ${join(root, 'tsconfig.build.json')}`;
// Same specifier rewrite for declarations, so node16/nodenext consumers resolve them.
for (const f of new Bun.Glob('**/*.d.ts').scanSync(join(root, 'dist/types'))) {
  const file = join(root, 'dist/types', f);
  await Bun.write(file, rewrite(await Bun.file(file).text(), join(src, f.replace(/\.d\.ts$/, '.ts'))));
}

// ── Custom Elements Manifest, enriched from the React component manifest (one source of truth).
const reactManifest = JSON.parse(await Bun.file(join(root, '../react/dist/void.manifest.json')).text());
const metaByTag = new Map<string, any>(reactManifest.components.filter((c: any) => c.element).map((c: any) => [c.element, c]));
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const EVENTS: Record<string, { name: string; description: string }[]> = {
  'void-switch': [{ name: 'change', description: 'Toggled; detail { checked }.' }],
  'void-tabs': [{ name: 'change', description: 'Active tab changed; detail { value }.' }],
  'void-theme-switcher': [{ name: 'change', description: 'Brand or mode changed; detail { brand } | { mode }.' }],
};
const DESCRIPTIONS: Record<string, string> = {
  'void-tab': 'A tab trigger inside <void-tabs> (role="tab").',
  'void-tab-panel': 'A tab panel inside <void-tabs> (role="tabpanel").',
};
const modules = [];
for (const f of entries.filter((e) => e.startsWith(join(src, 'elements/')))) {
  const mod = await import(f);
  const declarations = [];
  for (const [name, cls] of Object.entries<any>(mod)) {
    if (typeof cls !== 'function' || !('observedAttributes' in cls) || name === 'VoidElement') continue;
    const tag = 'void-' + kebab(name.replace(/^Void/, '')).slice(1);
    const meta = metaByTag.get(tag) ?? metaByTag.get(tag.replace('void-tabs', 'void-tabs'));
    const props: Record<string, any> = meta?.props ?? {};
    const byAttr = new Map(Object.entries(props).map(([k, v]) => [kebab(k), v]));
    declarations.push({
      kind: 'class',
      name,
      tagName: tag,
      customElement: true,
      description: DESCRIPTIONS[tag] ?? meta?.description ?? '',
      attributes: (cls.observedAttributes as string[]).map((a) => {
        const p = byAttr.get(a);
        return { name: a, ...(p?.description && { description: p.description }), type: { text: p?.values ? p.values.map((v: string) => `'${v}'`).join(' | ') : p?.type ?? 'string' }, ...(p?.default && { default: JSON.stringify(p.default) }) };
      }),
      events: EVENTS[tag] ?? [],
      slots: [{ name: '', description: 'Content (light DOM).' }],
    });
  }
  const rel = f.slice(src.length + 1).replace(/\.ts$/, '.js');
  modules.push({ kind: 'javascript-module', path: `dist/browser/${rel}`, declarations, exports: declarations.flatMap((d: any) => [{ kind: 'js', name: d.name, declaration: { name: d.name, module: `dist/browser/${rel}` } }, { kind: 'custom-element-definition', name: d.tagName, declaration: { name: d.name, module: `dist/browser/${rel}` } }]) });
}
await Bun.write(join(root, 'custom-elements.json'), JSON.stringify({ schemaVersion: '2.1.0', readme: 'README.md', modules }, null, 2) + '\n');
console.log(`✓ @void-ds/elements built ${entries.length - 1} element modules, ${modules.reduce((n, m) => n + m.declarations.length, 0)} custom elements`);
