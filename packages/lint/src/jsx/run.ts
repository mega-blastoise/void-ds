// Runs the ESLint-format Void rules over oxc-parser's ESTree AST, without ESLint.
// oxc parses TS/TSX natively (no `typescript` dependency, so it works on TS 7),
// and it is fast enough to run on every agent edit.
import { parseSync } from 'oxc-parser';
import { RULES, severityOf } from '../data';
import type { Diagnostic, Node, RuleContext, VoidRule, VoidSettings } from '../types';
import { JSX_RULES } from './rules';

export interface Parsed { program: Node; lines: number[] }

const LANG = (file: string) => (/\.tsx$/.test(file) ? 'tsx' : /\.[mc]?ts$/.test(file) ? 'ts' : 'jsx') as 'tsx' | 'ts' | 'jsx';

export function lineCol(lines: number[], offset: number): { line: number; column: number } {
  let lo = 0, hi = lines.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lines[mid]! <= offset) lo = mid; else hi = mid - 1; }
  return { line: lo + 1, column: offset - lines[lo]! + 1 };
}

/** `eslint-disable` / `-next-line` / `-line` comments naming void/* rules (or none = all). */
function disables(comments: { type: string; value: string; start: number }[], lines: number[]) {
  const file = new Set<string>(), byLine = new Map<number, Set<string>>();
  for (const c of comments) {
    const m = /^\s*eslint-disable(-next-line|-line)?(?:\s+([^\n]*?))?(?:\s+--.*)?\s*$/s.exec(c.value);
    if (!m) continue;
    const names = (m[2] ?? '').split(/[\s,]+/).filter(Boolean);
    const set = new Set(names.length ? names : ['*']);
    if (!m[1]) { for (const n of set) file.add(n); continue; }
    const line = lineCol(lines, c.start).line + (m[1] === '-next-line' ? 1 : 0);
    byLine.set(line, new Set([...(byLine.get(line) ?? []), ...set]));
  }
  return (check: string, line: number) =>
    file.has('*') || file.has(check) || !!byLine.get(line)?.has('*') || !!byLine.get(line)?.has(check);
}

export function runJsx(
  code: string,
  filename: string,
  opts: { settings?: VoidSettings; rules?: Record<string, VoidRule> } = {},
): { diagnostics: Diagnostic[]; parsed?: Parsed } {
  const rules = opts.rules ?? JSX_RULES;
  const r = parseSync(filename, code, { lang: LANG(filename) });
  const lines = [0];
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') lines.push(i + 1);
  const fatal = r.errors.find((e) => e.severity === 'Error');
  if (fatal) {
    const at = fatal.labels?.[0]?.start ?? 0;
    const { line, column } = lineCol(lines, at);
    return { diagnostics: [{ rule: 'PARSE', level: 'MUST', severity: 'error', check: 'oxc-parser', file: filename, line, column, endLine: line, endColumn: column, message: fatal.message }] };
  }
  const program = r.program as unknown as Node;

  // parent links + visitor dispatch
  const enter = new Map<string, ((n: Node) => void)[]>(), exit = new Map<string, ((n: Node) => void)[]>();
  const diagnostics: Diagnostic[] = [];
  const disabled = disables(r.comments as { type: string; value: string; start: number }[], lines);
  for (const [name, rule] of Object.entries(rules)) {
    const id = rule.meta.docs.voidRule;
    const check = `void/${name}`;
    const ctx: RuleContext = {
      filename,
      settings: { void: opts.settings ?? {} },
      sourceCode: { text: code },
      report({ node, message, fix }) {
        const start = lineCol(lines, node.start ?? 0), end = lineCol(lines, node.end ?? 0);
        if (disabled(check, start.line)) return;
        const op = fix?.({ replaceText: (n, text) => ({ range: [n.start!, n.end!], text }) });
        diagnostics.push({
          rule: id, level: RULES[id]!.level, severity: severityOf(RULES[id]!.level), check, file: filename,
          line: start.line, column: start.column, endLine: end.line, endColumn: end.column, message,
          ...(RULES[id]!.fix ? { fix: RULES[id]!.fix! } : {}),
          ...(op ? { autofix: op } : {}),
        });
      },
    };
    for (const [key, fn] of Object.entries(rule.create(ctx))) {
      const [type, phase] = key.split(':') as [string, string | undefined];
      const map = phase === 'exit' ? exit : enter;
      map.set(type, [...(map.get(type) ?? []), fn]);
    }
  }
  const visit = (n: Node, parent: Node | undefined) => {
    n.parent = parent;
    for (const fn of enter.get(n.type) ?? []) fn(n);
    for (const k in n) {
      if (k === 'parent') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c, n); }
      else if (v && typeof v === 'object' && typeof v.type === 'string') visit(v, n);
    }
    for (const fn of exit.get(n.type) ?? []) fn(n);
  };
  visit(program, undefined);
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column);
  return { diagnostics, parsed: { program, lines } };
}
