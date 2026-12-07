// Eval tasks (SPEC-AGENTIC §8.1): one directory per task under evals/tasks/.
//
//   tasks/<id>/task.md        frontmatter + the prompt an agent receives
//   tasks/<id>/start/…        optional files laid over the fixture before the run (edit tasks)
//   tasks/<id>/reference/…    the reference solution, laid over fixture + start
//
// Frontmatter: id, title, variant (react | elements), kind (page | component |
// edit | theme), pattern (a knowledge pattern id, optional), smoke (true for
// the nightly 10-task set, AQ-5), heldout (never shown to curator agents, §11).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { list, parseFrontmatter, str } from '@void-ds/knowledge';

export const EVALS = new URL('..', import.meta.url).pathname;
export const REPO = join(EVALS, '..');
export const TASKS_DIR = join(EVALS, 'tasks');

export type Variant = 'react' | 'elements';
export type Kind = 'page' | 'component' | 'edit' | 'theme';
export const KINDS: Kind[] = ['page', 'component', 'edit', 'theme'];

export interface Task {
  id: string;
  title: string;
  variant: Variant;
  kind: Kind;
  pattern?: string;
  tags: string[];
  smoke: boolean;
  heldout: boolean;
  /** The prompt as written in task.md. */
  prompt: string;
  dir: string;
}

/** Where the agent is told to work, per variant. The same sentence in every condition. */
export const ENTRY: Record<Variant, string> = { react: 'src/App.tsx', elements: 'index.html' };
const SUFFIX: Record<Variant, string> = {
  react: 'This is a React app. The screen lives in `src/App.tsx` (default export `App`). Don\'t add dependencies.',
  elements: 'This is a static HTML site with no framework. Put the page in `index.html` (scripts go in `src/main.ts`). Don\'t add dependencies.',
};

/** The full prompt an agent receives: the task, then the fixed per-variant sentence. */
export const promptOf = (t: Task) => `${t.prompt.trim()}\n\n${SUFFIX[t.variant]}`;

export function loadTask(dir: string): Task {
  const { meta, body } = parseFrontmatter(readFileSync(join(dir, 'task.md'), 'utf8'));
  const id = str(meta.id);
  const variant = str(meta.variant, 'react') as Variant;
  const kind = str(meta.kind, 'page') as Kind;
  if (!id) throw new Error(`${dir}/task.md: missing id`);
  if (variant !== 'react' && variant !== 'elements') throw new Error(`${id}: variant must be react or elements`);
  if (!KINDS.includes(kind)) throw new Error(`${id}: kind must be one of ${KINDS.join(', ')}`);
  if (!existsSync(join(dir, 'reference'))) throw new Error(`${id}: missing reference/`);
  const pattern = str(meta.pattern) || undefined;
  return {
    id, variant, kind, dir,
    title: str(meta.title, id),
    ...(pattern ? { pattern } : {}),
    tags: list(meta.tags),
    smoke: str(meta.smoke) === 'true',
    heldout: str(meta.heldout) === 'true',
    prompt: body.trim(),
  };
}

export function loadTasks(): Task[] {
  return readdirSync(TASKS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => loadTask(join(TASKS_DIR, d.name)))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** `smoke`, `all`, `heldout`, `public` (all but held-out), or a comma list of ids. */
export function selectTasks(all: Task[], selector = 'smoke'): Task[] {
  if (selector === 'all') return all;
  if (selector === 'smoke') return all.filter((t) => t.smoke);
  if (selector === 'heldout') return all.filter((t) => t.heldout);
  if (selector === 'public') return all.filter((t) => !t.heldout);
  const ids = selector.split(',').map((s) => s.trim()).filter(Boolean);
  const missing = ids.filter((id) => !all.some((t) => t.id === id));
  if (missing.length) throw new Error(`unknown task(s): ${missing.join(', ')}`);
  return all.filter((t) => ids.includes(t.id));
}
