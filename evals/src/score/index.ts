// Score one workspace (SPEC-AGENTIC §8.1 metrics). Deterministic and
// offline: the same files always produce the same score, so a run can be
// rescored after the scorer changes (`bun run eval score <workspace>`).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { checkCss, checkProject, collectFiles, type Diagnostic } from '@void-ds/lint';
import { ENTRY, type Task } from '../tasks';
import { applyReference, type Workspace } from '../workspace';
import { changesOf } from './changes';
import { composeFiles, jaccard } from './compose';
import { themeRender, type ThemeRender } from './themes';

/** Rules whose hits are values that only look right in one brand × mode (the lint half of theme robustness; the render half is themes.ts). */
export const THEME_RULES = new Set(['NO_RAW_COLOR', 'USE_TONE_NOT_COLOR', 'NO_RAW_SPACING', 'KNOWN_TOKENS', 'TOKEN_ROLE_MATCH', 'NO_PRIVATE_VARS', 'OVERRIDE_SYS_NOT_REF', 'THEME_VIA_ATTRIBUTES']);
/** Layout and type primitives: left out of the Jaccard, since how a page is stacked isn't what the reference prescribes. */
export const LAYOUT = new Set(['Stack', 'Grid', 'Container', 'Text', 'Heading', 'Eyebrow', 'Code', 'Kbd', 'VisuallyHidden', '.void-stack', '.void-grid', '.void-container', '.void-text', '.void-heading', '.void-eyebrow', '.void-code', '.void-kbd', '.void-visually-hidden']);
const RENDER = new URL('./render.ts', import.meta.url).pathname;
const RENDER_TIMEOUT_MS = 30_000;

export interface Score {
  files: string[];
  addedLines: number;
  /** The entry file builds (Bun.build of the app's main module). */
  build: { ok: boolean; errors: string[] };
  /** tsc --noEmit (React only; null for HTML). */
  typecheck: { ok: boolean; errors: number; first?: string } | null;
  check: { errors: number; warnings: number; perKloc: number; byRule: Record<string, number> };
  reimplementation: { hits: number; examples: string[] };
  a11y: { rendered: boolean; error?: string; violations: number; ids: string[]; consoleErrors: number };
  /** Static half: lint hits on rules for values that only look right in one theme. */
  theme: { hits: number };
  /** Render half (A5): every brand × mode in real Chrome. null when no Chrome is installed or rendering was turned off. */
  themeRender: ThemeRender | null;
  composition: { used: string[]; reference: string[]; jaccard: number; missing: string[]; extra: string[]; propsChecked: number; propsInvalid: string[] };
  /** No build/type/render failure, no check errors, no re-implementation, no axe violations (happy-dom). Unchanged since A1, so baselines compare. */
  firstPassClean: boolean;
  /** firstPassClean, plus clean in every brand × mode in Chrome: no untokened colours, no axe (contrast included), no runtime errors. null without Chrome. */
  strictClean: boolean | null;
}

/** HTML has no lint runner of its own: its <style> blocks go through the app Stylelint config. */
async function checkHtmlStyles(dir: string, file: string): Promise<Diagnostic[]> {
  const html = readFileSync(join(dir, file), 'utf8');
  const out: Diagnostic[] = [];
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const startLine = html.slice(0, m.index).split('\n').length - 1;
    for (const d of await checkCss(m[1]!, join(dir, `${file}.css`))) out.push({ ...d, file: join(dir, file), line: d.line + startLine });
  }
  return out;
}

async function build(dir: string, variant: Task['variant']): Promise<Score['build']> {
  const entry = join(dir, variant === 'react' ? 'src/main.tsx' : 'src/main.ts');
  try {
    const r = await Bun.build({ entrypoints: [entry], target: 'browser', throw: false });
    return { ok: r.success, errors: r.logs.filter((l) => l.level === 'error').map((l) => String(l.message ?? l).slice(0, 300)).slice(0, 5) };
  } catch (e) {
    return { ok: false, errors: [String(e).slice(0, 300)] };
  }
}

function typecheck(dir: string): Score['typecheck'] {
  try {
    execFileSync(join(dir, 'node_modules/.bin/tsc'), ['--noEmit', '-p', dir], { cwd: dir, stdio: 'pipe', encoding: 'utf8' });
    return { ok: true, errors: 0 };
  } catch (e) {
    const out = String((e as { stdout?: string }).stdout ?? e);
    const errs = out.split('\n').filter((l) => /error TS\d+/.test(l));
    return { ok: false, errors: errs.length || 1, ...(errs[0] ? { first: errs[0].slice(0, 300) } : {}) };
  }
}

function render(dir: string, variant: Task['variant']): Score['a11y'] {
  const r = spawnSync(process.execPath, [RENDER, dir, variant], { cwd: dir, encoding: 'utf8', timeout: RENDER_TIMEOUT_MS });
  const line = r.stdout?.trim().split('\n').pop();
  try {
    const j = JSON.parse(line ?? '') as { rendered: boolean; error?: string; consoleErrors: string[]; violations: { id: string; nodes: number }[] };
    return { rendered: j.rendered, ...(j.error ? { error: j.error } : {}), violations: j.violations.reduce((s, v) => s + v.nodes, 0), ids: j.violations.map((v) => v.id), consoleErrors: j.consoleErrors.length };
  } catch {
    return { rendered: false, error: r.error ? String(r.error) : (r.stderr || 'render produced no result').slice(0, 500), violations: 0, ids: [], consoleErrors: 0 };
  }
}

/** The component set the task's reference uses, computed the same way as the agent's. */
export function referenceNames(task: Task): string[] {
  const entry = ENTRY[task.variant];
  const ref = join(task.dir, 'reference');
  const files = collectRefFiles(ref, '');
  if (!files.includes(entry) && !existsSync(join(ref, entry))) throw new Error(`${task.id}: reference has no ${entry}`);
  return composeFiles(ref, files).names;
}
function collectRefFiles(root: string, rel: string): string[] {
  return readdirSync(join(root, rel)).flatMap((n) => {
    const p = rel ? `${rel}/${n}` : n;
    return statSync(join(root, p)).isDirectory() ? collectRefFiles(root, p) : [p];
  });
}

export interface ScoreOptions { /** Render in Chrome for the theme metric (default true; skipped when no Chrome). */ browser?: boolean }

export async function scoreWorkspace(ws: Workspace, opts: ScoreOptions = {}): Promise<Score> {
  const { dir, task } = ws;
  const changes = changesOf(dir);
  const abs = changes.files.map((f) => join(dir, f));

  const sources = await collectFiles([join(dir, 'src')]);
  const lint = await checkProject(sources, { targets: abs.filter((f) => sources.includes(f)) });
  const diagnostics = [...lint.diagnostics];
  for (const f of changes.files.filter((f) => f.endsWith('.html'))) diagnostics.push(...(await checkHtmlStyles(dir, f)));
  const byRule: Record<string, number> = {};
  for (const d of diagnostics) byRule[d.rule] = (byRule[d.rule] ?? 0) + 1;
  const errors = diagnostics.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.length - errors;

  const comp = composeFiles(dir, changes.files);
  const reference = referenceNames(task);
  const reimpl = [...diagnostics.filter((d) => d.rule === 'IMPORT_NOT_REIMPLEMENT').map((d) => d.message), ...comp.rawHtml];

  const b = await build(dir, task.variant);
  const tc = task.variant === 'react' ? typecheck(dir) : null;
  const a11y = render(dir, task.variant);
  const theme = diagnostics.filter((d) => THEME_RULES.has(d.rule)).length;
  const rendered = opts.browser === false || !changes.files.length || !b.ok ? null : await themeRender(dir, task.variant);

  const clean = changes.files.length > 0 && b.ok && (tc?.ok ?? true) && a11y.rendered && !a11y.error && errors === 0 && reimpl.length === 0 && a11y.violations === 0;
  return {
    files: changes.files,
    addedLines: changes.added,
    build: b,
    typecheck: tc,
    check: { errors, warnings, perKloc: changes.added ? Math.round((diagnostics.length / changes.added) * 1000 * 10) / 10 : 0, byRule },
    reimplementation: { hits: reimpl.length, examples: reimpl.slice(0, 5) },
    a11y,
    theme: { hits: theme },
    themeRender: rendered,
    composition: {
      used: comp.names, reference,
      jaccard: Math.round(jaccard(comp.names.filter((n) => !LAYOUT.has(n)), reference.filter((n) => !LAYOUT.has(n))) * 1000) / 1000,
      missing: reference.filter((n) => !comp.names.includes(n)),
      extra: comp.names.filter((n) => !reference.includes(n)),
      propsChecked: comp.props.checked, propsInvalid: comp.props.invalid,
    },
    firstPassClean: clean,
    strictClean: rendered ? clean && rendered.themes > 0 && !rendered.untokened && !rendered.axe && !rendered.errors.length : null,
  };
}

/** Score the reference solution in a fresh workspace (the harness self-test and the metric ceiling). */
export async function scoreReference(ws: Workspace, opts: ScoreOptions = {}): Promise<Score> {
  applyReference(ws);
  return scoreWorkspace(ws, opts);
}
