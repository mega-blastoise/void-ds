// `void-ds check` (SPEC-AGENTIC §5.2, §5.3).
//
//   void-ds check [paths…]            lint (default: ./src if present, else .)
//     --changed                       only lines changed vs git HEAD (plus untracked files)
//     --format pretty|json|sarif      default pretty
//     --fix                           apply safe autofixes in place
//     --max <n>                       cap pretty output at n findings
//     --assume-void                   treat names matching @void-ds/react exports as Void without imports
//     --source <module>               another module that re-exports @void-ds/react (repeatable)
//   void-ds check --hook              agent post-edit hook: reads the hook payload on stdin, checks the
//                                     edited file's changed lines, prints ≤ 20 findings to stderr, exits 2
//
// Exit codes: 0 clean (or warnings only), 1 errors, 2 hook findings.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import pc from 'picocolors';
import {
  applyFixes, checkProject, collectFiles, CSS_FILE, formatJson, formatPretty, formatSarif, JS_FILE,
  type CheckResult, type Diagnostic, type PrettyStyle, type VoidSettings,
} from '@void-ds/lint';

const HOOK_MAX = 20;
/** git reports real paths (/private/var/… on macOS); compare like with like. */
const real = (p: string) => { try { return realpathSync(p); } catch { return p; } };

export interface CheckFlags {
  changed?: boolean;
  format?: string;
  fix?: boolean;
  max?: string | number;
  hook?: boolean;
  assumeVoid?: boolean;
  source?: string | string[];
}

const FORMATS = ['pretty', 'json', 'sarif'];
/** Colour for humans only: picocolors honours NO_COLOR / FORCE_COLOR and a non-TTY stdout. */
const STYLE: PrettyStyle = { file: pc.cyan, error: pc.red, warning: pc.yellow, dim: pc.dim, ok: pc.green, fail: (s) => pc.bold(pc.red(s)) };

export async function check(positionals: string[], values: CheckFlags): Promise<number> {
  const format = values.format ?? 'pretty';
  if (!FORMATS.includes(format)) { console.error(pc.red(`--format must be one of ${FORMATS.join(', ')}`)); return 1; }
  const max = values.max === undefined ? undefined : Number(values.max);
  if (max !== undefined && !(max > 0)) { console.error(pc.red('--max must be a positive number')); return 1; }
  const sources = values.source === undefined ? [] : [values.source].flat();
  const settings: VoidSettings = { assumeVoid: !!values.assumeVoid, sources };
  if (values.hook) return hook(settings);

  const cwd = real(process.cwd());
  const roots = positionals.length ? positionals.map((p) => real(resolve(cwd, p))) : [existsSync(resolve(cwd, 'src')) ? resolve(cwd, 'src') : cwd];
  const files = await collectFiles(roots);
  let targets = files, lines: Map<string, Set<number>> | undefined;
  if (values.changed) {
    const changed = gitChanges(cwd);
    if (!changed) { console.error(pc.red('void-ds check --changed needs a git repository')); return 1; }
    targets = files.filter((f) => changed.files.has(f));
    lines = changed.lines;
  }

  let result = await checkProject(files, { targets, settings, ...(lines ? { lines } : {}) });
  if (values.fix) result = await fix(result, files, targets, settings, lines);
  const shown: CheckResult = { ...result, diagnostics: result.diagnostics.map((d) => ({ ...d, file: relative(cwd, d.file) })) };
  const out = format === 'json' ? formatJson(shown) : format === 'sarif' ? formatSarif(shown)
    : formatPretty(shown, { style: STYLE, ...(max ? { max } : {}) });
  console.log(out);
  return result.diagnostics.some((d) => d.severity === 'error') ? 1 : 0;
}

/** Apply autofixes file by file, then re-check so the report shows what is left. */
async function fix(result: CheckResult, files: string[], targets: string[], settings: VoidSettings, lines?: Map<string, Set<number>>) {
  const byFile = new Map<string, Diagnostic[]>();
  for (const d of result.diagnostics) if (d.autofix) byFile.set(d.file, [...(byFile.get(d.file) ?? []), d]);
  for (const [file, ds] of byFile) await writeFile(file, applyFixes(await readFile(file, 'utf8'), ds));
  if (byFile.size) console.error(pc.green(`fixed ${[...byFile.values()].flat().length} finding(s) in ${byFile.size} file(s)`));
  return byFile.size ? checkProject(files, { targets, settings, ...(lines ? { lines } : {}) }) : result;
}

/** Files changed vs HEAD (tracked + untracked) and, per tracked file, the changed line numbers (untracked files have no entry: every line is new). */
function gitChanges(cwd: string): { files: Set<string>; lines: Map<string, Set<number>> } | undefined {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let top: string;
  try { top = git('rev-parse', '--show-toplevel').trim(); } catch { return undefined; }
  const files = new Set<string>(), lines = new Map<string, Set<number>>();
  let hasHead = true;
  try { git('rev-parse', '--verify', 'HEAD'); } catch { hasHead = false; }
  if (hasHead) {
    let file: string | undefined;
    for (const line of git('diff', '-U0', '--no-color', 'HEAD').split('\n')) {
      const f = /^\+\+\+ b\/(.+)$/.exec(line);
      if (f) { file = resolve(top, f[1]!); files.add(file); lines.set(file, new Set()); continue; }
      const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
      if (h && file) { const start = Number(h[1]), n = h[2] === undefined ? 1 : Number(h[2]); for (let i = 0; i < n; i++) lines.get(file)!.add(start + i); }
    }
  }
  for (const f of git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean)) files.add(resolve(top, f));
  return { files, lines };
}

/** Claude Code / Codex post-edit hook: payload on stdin, findings on stderr, exit 2 so the agent sees them. */
async function hook(settings: VoidSettings): Promise<number> {
  let payload: { cwd?: string; tool_input?: Record<string, unknown> } = {};
  try { payload = JSON.parse(readFileSync(0, 'utf8')); } catch { return 0; }
  const cwd = real(payload.cwd ?? process.cwd());
  const input = payload.tool_input ?? {};
  const named = [input.file_path, input.path, input.notebook_path].filter((x): x is string => typeof x === 'string');
  // Codex apply_patch: "*** Update File: path" / "*** Add File: path"
  const patch = typeof input.input === 'string' ? input.input : typeof input.patch === 'string' ? input.patch : '';
  for (const m of patch.matchAll(/^\*\*\* (?:Update|Add) File: (.+)$/gm)) named.push(m[1]!.trim());
  const edited = named.map((f) => real(isAbsolute(f) ? f : resolve(cwd, f))).filter((f) => (JS_FILE.test(f) || CSS_FILE.test(f)) && existsSync(f));
  if (!edited.length) return 0;

  const files = [...new Set([...(await collectFiles([cwd])), ...edited])];
  const changed = gitChanges(cwd);
  // tracked: only changed lines are new; unchanged tracked file: nothing is new; untracked: everything is
  const lines = changed ? new Map(edited.filter((f) => changed.lines.has(f) || !changed.files.has(f) && isTracked(cwd, f)).map((f) => [f, changed.lines.get(f) ?? new Set<number>()])) : undefined;
  const result = await checkProject(files, { targets: edited, settings, ...(lines ? { lines } : {}) });
  if (!result.diagnostics.length) return 0;
  const shown: CheckResult = { ...result, diagnostics: result.diagnostics.map((d) => ({ ...d, file: relative(cwd, d.file) })) };
  console.error(`Void DS: ${result.diagnostics.length} new finding(s) in what you just edited. Fix them before moving on (rule IDs are in DESIGN.md / void_rules):\n${formatPretty(shown, { max: HOOK_MAX })}`);
  return 2;
}

function isTracked(cwd: string, file: string): boolean {
  try { execFileSync('git', ['ls-files', '--error-unmatch', file], { cwd, stdio: 'ignore' }); return true; } catch { return false; }
}
