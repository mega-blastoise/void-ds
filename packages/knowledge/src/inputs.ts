// Inputs read from the rest of the repo (docs demos).
import { join } from 'node:path';

export const repo = new URL('../../../', import.meta.url).pathname;

/** Demo ids ("file/Export") defined in apps/docs/src/demos. */
export async function docsDemos(): Promise<Set<string>> {
  const dir = join(repo, 'apps/docs/src/demos');
  const ids = new Set<string>();
  for (const f of new Bun.Glob('*.tsx').scanSync(dir)) {
    const src = await Bun.file(join(dir, f)).text();
    for (const m of src.matchAll(/^export function (\w+)/gm)) ids.add(`${f.replace(/\.tsx$/, '')}/${m[1]}`);
  }
  return ids;
}

