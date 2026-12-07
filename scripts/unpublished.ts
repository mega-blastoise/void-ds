// Lists the public @void-ds packages whose current version isn't on npm yet.
// release.yml uses it to decide whether the protected publish job should run,
// so pushes with nothing to publish never wait for an approval.
//   bun scripts/unpublished.ts            → one name@version per line
//   bun scripts/unpublished.ts --github   → also writes publish=true|false to $GITHUB_OUTPUT
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const pending: string[] = [];
for (const dir of readdirSync(join(root, 'packages'))) {
  let pkg: { name: string; version: string; private?: boolean };
  try { pkg = JSON.parse(readFileSync(join(root, 'packages', dir, 'package.json'), 'utf8')); } catch { continue; }
  if (pkg.private) continue;
  const res = await fetch(`https://registry.npmjs.org/${pkg.name}/${pkg.version}`);
  if (res.status === 404) pending.push(`${pkg.name}@${pkg.version}`);
  else if (!res.ok) throw new Error(`npm registry: ${res.status} for ${pkg.name}@${pkg.version}`);
}
for (const p of pending) console.log(p);
if (process.argv.includes('--github') && process.env.GITHUB_OUTPUT)
  appendFileSync(process.env.GITHUB_OUTPUT, `publish=${pending.length > 0}\n`);
