// check:manifest (SPEC §9.4). For every React component folder:
//   - a *.meta.ts and a *.stories.tsx exist;
//   - each meta prop is a real prop of the component (appears in its source),
//     except props inherited from the Radix primitive or the DOM;
//   - each declared state is shown by a story (the state name, or its words,
//     appear in the stories file);
//   - the component is exercised by at least one test.
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const comps = join(root, 'packages/react/src/components');
const INHERITED = new Set(['checked', 'value', 'orientation', 'side', 'duration', 'type', 'aria-label']);
const errors: string[] = [];
const dirs = [...new Bun.Glob('*/').scanSync({ cwd: comps, onlyFiles: false })].map((d) => d.replace(/\/$/, ''));
const allTests = (await Promise.all([...new Bun.Glob('**/*.test.tsx').scanSync(comps)].map((f) => Bun.file(join(comps, f)).text()))).join('\n');

let metas = 0;
for (const dir of dirs.sort()) {
  const files = [...new Bun.Glob('*').scanSync(join(comps, dir))].sort();
  const meta = files.find((f) => f.endsWith('.meta.ts'));
  const story = files.find((f) => f.endsWith('.stories.tsx'));
  const sources = files.filter((f) => f.endsWith('.tsx') && !f.includes('.stories.') && !f.includes('.test.'));
  if (!meta) { if (sources.length) errors.push(`${dir}: no *.meta.ts`); continue; }
  if (!story) errors.push(`${dir}: no *.stories.tsx`);
  const src = (await Promise.all(sources.map((f) => Bun.file(join(comps, dir, f)).text()))).join('\n');
  const stories = story ? (await Bun.file(join(comps, dir, story)).text()).toLowerCase() : '';
  const mod = await import(join(comps, dir, meta));
  for (const [exportName, m] of Object.entries<any>(mod)) {
    if (!exportName.endsWith('Meta')) continue;
    metas++;
    for (const prop of Object.keys(m.props)) {
      if (INHERITED.has(prop)) continue;
      if (!new RegExp(`\\b${prop}\\b`).test(src)) errors.push(`${m.name}: meta prop "${prop}" not found in ${dir}/*.tsx`);
    }
    for (const state of m.states as string[]) {
      const words = state.split('-');
      const shown = [state, words.join(' '), words.at(-1)!].some((w) => stories.includes(w.toLowerCase()));
      if (!shown) errors.push(`${m.name}: state "${state}" has no story in ${story ?? '(missing)'}`);
    }
    if (!new RegExp(`<${m.name}[\\s>/]`).test(allTests) && !allTests.includes(`${m.name}(`)) errors.push(`${m.name}: not exercised by any *.test.tsx`);
  }
}
if (errors.length) {
  console.error(`✗ check:manifest (${errors.length})\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ check:manifest ${metas} component manifests across ${dirs.length} folders`);
