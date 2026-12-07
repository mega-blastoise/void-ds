// The Void check engine (SPEC-AGENTIC §5.2): JSX/TS rules on oxc, CSS rules on
// Stylelint, plus two project-wide rules no single-file linter can see. Used by
// `void-ds check` (CLI, hook, CI) and MCP `void_validate`, so an agent sees
// exactly what CI sees.
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import stylelint from 'stylelint';
import { appConfig, CSS_RULE_IDS } from './css/config';
import { RULES, severityOf } from './data';
import { walk } from './jsx/ast';
import { lineCol, runJsx, type Parsed } from './jsx/run';
import type { Diagnostic, Node, VoidSettings } from './types';

export const JS_FILE = /\.(tsx|jsx|ts|js|mjs|mts)$/;
export const CSS_FILE = /\.css$/;
const IGNORED_DIRS = new Set(['node_modules', 'dist', 'build', 'out', '.next', '.turbo', '.git', 'coverage', 'storybook-static', '.generated']);
const IGNORED_FILE = /\.d\.ts$|\.min\.(js|css)$/;

/** Check one in-memory file (MCP `void_validate`, editor integrations). */
export async function checkSource(code: string, filename: string, settings: VoidSettings = {}): Promise<Diagnostic[]> {
  if (CSS_FILE.test(filename)) return checkCss(code, filename);
  if (JS_FILE.test(filename)) return runJsx(code, filename, { settings }).diagnostics;
  return [];
}

export async function checkCss(code: string, filename: string): Promise<Diagnostic[]> {
  const { results } = await stylelint.lint({ code, codeFilename: filename, config: appConfig, computeEditInfo: true });
  const out: Diagnostic[] = [];
  for (const w of results[0]?.warnings ?? []) {
    const id = CSS_RULE_IDS[w.rule];
    const info = id ? RULES[id] : undefined;
    out.push({
      rule: id ?? 'PARSE', level: info?.level ?? 'MUST', severity: info ? severityOf(info.level) : 'error', check: w.rule, file: filename,
      line: w.line, column: w.column, endLine: w.endLine ?? w.line, endColumn: w.endColumn ?? w.column,
      message: w.text.replace(/\s*\([\w/-]+\)$/, ''),
      ...(info?.fix ? { fix: info.fix } : {}),
      ...(w.fix ? { autofix: { range: w.fix.range, text: w.fix.text } } : {}),
    });
  }
  return out.sort((a, b) => a.line - b.line || a.column - b.column);
}

/** Every lintable file under `dirs` (skipping build output and dependencies). */
export async function collectFiles(dirs: string[]): Promise<string[]> {
  const out: string[] = [];
  const visit = async (p: string) => {
    let entries;
    try { entries = await readdir(p, { withFileTypes: true }); } catch { if (JS_FILE.test(p) || CSS_FILE.test(p)) out.push(p); return; }
    for (const e of entries) {
      if (e.isDirectory()) { if (!IGNORED_DIRS.has(e.name) && !e.name.startsWith('.')) await visit(join(p, e.name)); }
      else if ((JS_FILE.test(e.name) || CSS_FILE.test(e.name)) && !IGNORED_FILE.test(e.name)) out.push(join(p, e.name));
    }
  };
  for (const d of dirs) await visit(d);
  return [...new Set(out)].sort();
}

export interface CheckOptions {
  /** Files to report on (default: all of `files`). The rest are read only for project-wide facts. */
  targets?: string[];
  /** Report only diagnostics that touch these lines (`--changed`), per absolute file path. */
  lines?: Map<string, Set<number>>;
  settings?: VoidSettings;
  /** Paths in the output are relative to this. */
  cwd?: string;
}

export interface CheckResult { diagnostics: Diagnostic[]; files: number }

export async function checkProject(files: string[], opts: CheckOptions = {}): Promise<CheckResult> {
  const targets = new Set(opts.targets ?? files);
  const facts: Facts[] = [];
  let diagnostics: Diagnostic[] = [];
  for (const file of files) {
    const code = await readFile(file, 'utf8');
    if (JS_FILE.test(file)) {
      const r = runJsx(code, file, { settings: opts.settings ?? {}, ...(targets.has(file) ? {} : { rules: {} }) });
      if (targets.has(file)) diagnostics.push(...r.diagnostics);
      if (r.parsed) facts.push(factsOf(file, r.parsed));
    } else if (CSS_FILE.test(file) && targets.has(file)) {
      diagnostics.push(...(await checkCss(code, file)));
    }
  }
  diagnostics.push(...projectRules(facts).filter((d) => targets.has(d.file)));
  if (opts.lines) diagnostics = diagnostics.filter((d) => {
    const set = opts.lines!.get(d.file);
    if (!set) return true; // untracked/new file: everything is new
    for (let l = d.line; l <= d.endLine; l++) if (set.has(l)) return true;
    return false;
  });
  if (opts.cwd) diagnostics = diagnostics.map((d) => ({ ...d, file: relative(opts.cwd!, d.file) }));
  return { diagnostics, files: targets.size };
}

// ── project-wide rules ───────────────────────────────────────────────────────

interface Facts { file: string; css: { full: boolean; node: Node }[]; imports: Map<string, Node>; lines: number[] }

function factsOf(file: string, parsed: Parsed): Facts {
  const css: Facts['css'] = [], imports = new Map<string, Node>();
  walk(parsed.program, (n) => {
    if (n.type !== 'ImportDeclaration') return;
    const src = n.source.value as string;
    if (src === '@void-ds/css' || src === '@void-ds/css/min') css.push({ full: true, node: n });
    else if (src.startsWith('@void-ds/css/components/')) css.push({ full: false, node: n });
    else if (src === '@void-ds/react') for (const s of n.specifiers) if (s.type === 'ImportSpecifier') imports.set(s.imported.name ?? s.imported.value, s);
    return false;
  });
  return { file, css, imports, lines: parsed.lines };
}

function projectRules(all: Facts[]): Diagnostic[] {
  const out: Diagnostic[] = [];
  const at = (f: Facts, node: Node, id: string, check: string, message: string) => {
    const s = lineCol(f.lines, node.start!), e = lineCol(f.lines, node.end!);
    out.push({ rule: id, level: RULES[id]!.level, severity: severityOf(RULES[id]!.level), check, file: f.file, line: s.line, column: s.column, endLine: e.line, endColumn: e.column, message: `${message} (${id})`, ...(RULES[id]!.fix ? { fix: RULES[id]!.fix! } : {}) });
  };
  // LOAD_CSS_ONCE across files
  const full = all.flatMap((f) => f.css.filter((c) => c.full).map((c) => ({ f, c })));
  for (const { f, c } of full.slice(1)) at(f, c.node, 'LOAD_CSS_ONCE', 'void-ds/project', `@void-ds/css is also imported in ${relative(process.cwd(), full[0]!.f.file)}; load it once at the app root`);
  if (full.length) for (const f of all) for (const c of f.css) if (!c.full && !f.css.some((x) => x.full))
    at(f, c.node, 'LOAD_CSS_ONCE', 'void-ds/project', `${c.node.source.value} is already in the @void-ds/css loaded at the root`);
  // PROVIDERS_AT_ROOT: a consumer with no provider anywhere in the project
  for (const [use, provider] of [['useToast', 'ToastProvider'], ['Tooltip', 'TooltipProvider']] as const) {
    if (all.some((f) => f.imports.has(provider))) continue;
    for (const f of all) {
      const node = f.imports.get(use);
      if (node) at(f, node, 'PROVIDERS_AT_ROOT', 'void-ds/project', `${use} is used but no file renders <${provider}>; add it once near the app root`);
    }
  }
  return out;
}

// ── output ───────────────────────────────────────────────────────────────────

export function summarize(ds: Diagnostic[]) {
  return { errors: ds.filter((d) => d.severity === 'error').length, warnings: ds.filter((d) => d.severity === 'warning').length };
}

/** Styling hooks for formatPretty (identity by default, so output stays plain for agents and logs). */
export interface PrettyStyle { file(s: string): string; error(s: string): string; warning(s: string): string; dim(s: string): string; ok(s: string): string; fail(s: string): string }
const plain = (s: string) => s;
const PLAIN: PrettyStyle = { file: plain, error: plain, warning: plain, dim: plain, ok: plain, fail: plain };

export function formatPretty(r: CheckResult, opts: { max?: number; style?: PrettyStyle } = {}): string {
  const c = opts.style ?? PLAIN;
  const { errors, warnings } = summarize(r.diagnostics);
  const shown = opts.max ? r.diagnostics.slice(0, opts.max) : r.diagnostics;
  const lines = shown.map((d) => `${c.file(`${d.file}:${d.line}:${d.column}`)}  ${d.severity === 'error' ? c.error('error  ') : c.warning('warning')}  ${d.message}${d.autofix ? c.dim('  [fixable]') : ''}`);
  if (shown.length < r.diagnostics.length) lines.push(c.dim(`… ${r.diagnostics.length - shown.length} more`));
  lines.push(r.diagnostics.length ? c.fail(`✗ void-ds check: ${errors} error(s), ${warnings} warning(s) in ${r.files} file(s)`) : c.ok(`✓ void-ds check: ${r.files} file(s) clean`));
  return lines.join('\n');
}

export function formatJson(r: CheckResult): string {
  return JSON.stringify({ version: 1, files: r.files, ...summarize(r.diagnostics), diagnostics: r.diagnostics }, null, 2);
}

/** SARIF 2.1.0 for GitHub code scanning. */
export function formatSarif(r: CheckResult): string {
  const ids = [...new Set(r.diagnostics.map((d) => d.rule))];
  return JSON.stringify({
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: { driver: {
        name: 'void-ds check', informationUri: 'https://mega-blastoise.github.io/void-ds/get-started/rules/',
        rules: ids.map((id) => ({
          id, shortDescription: { text: RULES[id]?.text.replace(/`/g, '') ?? id },
          helpUri: `https://mega-blastoise.github.io/void-ds/get-started/rules/#rule-${id.toLowerCase().replace(/_/g, '-')}`,
          ...(RULES[id]?.fix ? { help: { text: RULES[id]!.fix!.replace(/`/g, '') } } : {}),
        })),
      } },
      results: r.diagnostics.map((d) => ({
        ruleId: d.rule, level: d.severity === 'error' ? 'error' : 'warning', message: { text: d.message },
        locations: [{ physicalLocation: { artifactLocation: { uri: d.file }, region: { startLine: d.line, startColumn: d.column, endLine: d.endLine, endColumn: d.endColumn } } }],
      })),
    }],
  }, null, 2);
}

/** Apply every autofix (non-overlapping, last first) to a source string. */
export function applyFixes(code: string, ds: Diagnostic[]): string {
  const fixes = ds.flatMap((d) => (d.autofix ? [d.autofix] : [])).sort((a, b) => b.range[0] - a.range[0]);
  let end = Infinity;
  for (const f of fixes) {
    if (f.range[1] > end) continue;
    code = code.slice(0, f.range[0]) + f.text + code.slice(f.range[1]);
    end = f.range[0];
  }
  return code;
}
