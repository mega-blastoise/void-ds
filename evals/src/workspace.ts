// An eval workspace: a throwaway consumer app outside the monorepo, so the
// agent sees only what a real consumer would (no repo AGENTS.md / CLAUDE.md
// up the tree, AQ-7).
//
//   fixture (react | elements) → task start/ → git commit "fixture"
//   → condition files (void-ds init, pruned) → git commit, tag eval-base
//   → the agent works → score = diff against eval-base
//
// node_modules holds symlinks to this repo's built packages (they aren't on
// npm yet), so imports resolve exactly as they would after `npm i`.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { EVALS, type Task, type Variant } from './tasks';

export const BASE_TAG = 'eval-base';
/** Harness-owned files (agent transcript, score) live here, ignored by git and by scoring. */
export const EVAL_DIR = '.eval';

const MODULES: Record<Variant, string[]> = {
  react: ['@void-ds/react', '@void-ds/css', '@void-ds/agent', '@void-ds/lint', '@void-ds/mcp', '@void-ds/tokens', 'react', 'react-dom', '@types/react', '@types/react-dom', 'typescript'],
  elements: ['@void-ds/elements', '@void-ds/css', '@void-ds/agent', '@void-ds/lint', '@void-ds/mcp', '@void-ds/tokens', 'typescript'],
};
const BINS: Record<string, string> = { 'void-ds': '@void-ds/agent/dist/cli.js', 'void-ds-mcp': '@void-ds/mcp/dist/cli.js', tsc: 'typescript/bin/tsc' };

export function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', ['-c', 'user.name=void-evals', '-c', 'user.email=evals@void-ds.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

/** Link the repo's packages into `<ws>/node_modules` (real paths, so each package's own deps resolve from the repo). */
function linkModules(ws: string, variant: Variant) {
  const nm = join(ws, 'node_modules');
  for (const name of MODULES[variant]) {
    const target = realpathSync(join(EVALS, 'node_modules', name));
    mkdirSync(dirname(join(nm, name)), { recursive: true });
    symlinkSync(target, join(nm, name), 'dir');
  }
  mkdirSync(join(nm, '.bin'), { recursive: true });
  for (const [bin, rel] of Object.entries(BINS)) {
    if (existsSync(join(nm, rel))) symlinkSync(join(nm, rel), join(nm, '.bin', bin));
  }
}

export interface Workspace { dir: string; task: Task }

/** Create the workspace for `task`: fixture + start files, committed. Conditions are applied separately. */
export function createWorkspace(task: Task, parent?: string): Workspace {
  const root = parent ?? join(tmpdir(), 'void-evals');
  mkdirSync(root, { recursive: true });
  const dir = realpathSync(mkdtempSync(join(root, `${task.id}-`)));
  cpSync(join(EVALS, 'fixtures', task.variant), dir, { recursive: true });
  if (existsSync(join(task.dir, 'start'))) cpSync(join(task.dir, 'start'), dir, { recursive: true });
  writeFileSync(join(dir, '.gitignore'), `node_modules/\n${EVAL_DIR}/\n`);
  linkModules(dir, task.variant);
  mkdirSync(join(dir, EVAL_DIR));
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'fixture');
  return { dir, task };
}

/** Commit whatever the condition wrote and mark the point the agent starts from. */
export function sealBase(ws: Workspace) {
  git(ws.dir, 'add', '-A');
  git(ws.dir, 'commit', '-q', '--allow-empty', '-m', 'condition');
  git(ws.dir, 'tag', BASE_TAG);
}

/** Lay the task's reference solution over the workspace, as if an agent had written it. */
export function applyReference(ws: Workspace) {
  cpSync(join(ws.task.dir, 'reference'), ws.dir, { recursive: true });
}

export function removeWorkspace(ws: Workspace) {
  rmSync(ws.dir, { recursive: true, force: true });
}
