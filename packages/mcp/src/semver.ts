// Version ordering for void_migrate and `void-ds migrate`. A copy of
// packages/knowledge/src/migrations.ts (knowledge is build-time only and never
// ships); test/semver.test.ts keeps the two in step.
const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

/** -1, 0 or 1. Pre-releases sort before their release; non-semver throws. */
export function compareVersions(a: string, b: string): number {
  const pa = SEMVER.exec(a.replace(/^[v^~=]+/, '')), pb = SEMVER.exec(b.replace(/^[v^~=]+/, ''));
  if (!pa || !pb) throw new Error(`not a version: ${!pa ? a : b}`);
  for (let i = 1; i <= 3; i++) {
    const d = Number(pa[i]) - Number(pb[i]);
    if (d) return Math.sign(d);
  }
  if (pa[4] === pb[4]) return 0;
  if (!pa[4]) return 1;
  if (!pb[4]) return -1;
  return pa[4] < pb[4] ? -1 : 1;
}

/** Migrations to apply going from `installed` to `target`, in order. */
export function migrationsBetween<M extends { from: string; to: string }>(list: readonly M[], installed: string, target: string): M[] {
  return list
    .filter((m) => compareVersions(m.from, installed) >= 0 && compareVersions(m.to, target) <= 0)
    .sort((a, b) => compareVersions(a.from, b.from));
}
