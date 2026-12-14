// No `workspace:` ranges, anywhere. Internal dependencies name the real
// version (bun still links the local package when the version matches, and
// `changeset version` moves every pin on a bump). npm doesn't rewrite
// `workspace:` on publish, which is how 0.1.0 of four packages shipped
// uninstallable. Part of `bun run check`.
import { readFileSync } from 'node:fs';
import { $ } from 'bun';

const root = new URL('..', import.meta.url).pathname;
const files = (await $`git ls-files -co --exclude-standard -- '*package.json'`.cwd(root).text()).split('\n').filter((f) => f && !f.includes('node_modules/'));
const problems: string[] = [];
for (const f of files) {
  const pkg = JSON.parse(readFileSync(root + f, 'utf8'));
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'])
    for (const [dep, range] of Object.entries<string>(pkg[field] ?? {}))
      if (range.startsWith('workspace:')) problems.push(`${f}: ${field}.${dep} is "${range}"; use the package's version (e.g. "${dep}": "x.y.z")`);
}
if (problems.length) { console.error(`✗ workspace: ranges found\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`✓ no workspace: ranges in ${files.length} package.json files`);
