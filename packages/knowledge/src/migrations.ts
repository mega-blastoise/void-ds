// Migrations (SPEC-AGENTIC §6.1 void_migrate, §8.3 void-migrator): one entry
// per breaking Void DS release. Authored here, validated by `check:manifest`,
// served by MCP void_migrate and applied by `void-ds migrate`.
//
// `renamed` is what the codemod applies mechanically, in app code that imports
// from @void-ds/react:
//   "OldName": "NewName"          a component (or any export) was renamed
//   "Button.oldProp": "newProp"   a prop was renamed on one component
// Everything else is a human step in `steps`.

export interface Migration {
  /** Last version with the old API. */
  from: string;
  /** First version with the new API. */
  to: string;
  summary: string;
  /** Ordered steps, in plain words, for what the codemod can't do. */
  steps: string[];
  /** Commands to run (e.g. a token rebuild), shown, never run automatically. */
  codemods: string[];
  renamed: Record<string, string>;
}

/** Breaking releases, oldest first. Empty until the first one ships. */
export const MIGRATIONS: Migration[] = [];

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
export function migrationsBetween(list: readonly Migration[], installed: string, target: string): Migration[] {
  return list
    .filter((m) => compareVersions(m.from, installed) >= 0 && compareVersions(m.to, target) <= 0)
    .sort((a, b) => compareVersions(a.from, b.from));
}

/** Problems with the migration list, given the current @void-ds/react exports and component props. */
export function validateMigrations(list: readonly Migration[], exports: Set<string>, props: Map<string, Set<string>>): string[] {
  const errors: string[] = [];
  list.forEach((m, i) => {
    const at = `migration ${m.from} → ${m.to}`;
    try { if (compareVersions(m.from, m.to) >= 0) errors.push(`${at}: from must be older than to`); } catch (e) { errors.push(`${at}: ${(e as Error).message}`); }
    if (i > 0) try { if (compareVersions(list[i - 1]!.to, m.from) > 0) errors.push(`${at}: list must be in version order`); } catch { /* reported above */ }
    if (!m.summary) errors.push(`${at}: needs a summary`);
    for (const [oldName, newName] of Object.entries(m.renamed)) {
      const [comp, prop] = oldName.split('.');
      if (prop) {
        if (!props.get(comp!)?.has(newName)) errors.push(`${at}: renamed ${oldName} → ${newName}, but ${comp} has no prop "${newName}"`);
      } else if (!exports.has(newName)) errors.push(`${at}: renamed ${oldName} → ${newName}, but @void-ds/react doesn't export ${newName}`);
    }
  });
  return errors;
}
