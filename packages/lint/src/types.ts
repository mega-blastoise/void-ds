import type { Level } from './data';

/** One finding, in the shape `void-ds check --format json` and MCP `void_validate` return. */
export interface Diagnostic {
  /** Rules v2 ID (`NO_RAW_COLOR`); look it up with `void_rules` or DESIGN.md. */
  rule: string;
  level: Level;
  severity: 'error' | 'warning';
  /** The lint rule that found it (`void/no-raw-color`, `color-no-hex`). */
  check: string;
  file: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  message: string;
  /** Short imperative fix hint from the rule. */
  fix?: string;
  /** A safe automatic fix (byte range in the source → replacement). */
  autofix?: { range: [number, number]; text: string };
}

/** An ESTree node (oxc-parser or any ESLint parser). Kept loose on purpose: rules read a handful of fields. */
export interface Node {
  type: string;
  parent?: Node | undefined;
  start?: number;
  end?: number;
  range?: [number, number];
  [key: string]: any;
}

export interface FixOp { range: [number, number]; text: string }
export interface Fixer {
  replaceText(node: Node, text: string): FixOp;
}

/** The subset of ESLint's RuleContext the Void rules use, so they run in ESLint and in our oxc runner alike. */
export interface RuleContext {
  filename: string;
  settings: { void?: VoidSettings } & Record<string, unknown>;
  sourceCode: { text: string };
  report(d: { node: Node; message: string; fix?: (fixer: Fixer) => FixOp | null }): void;
}

export interface VoidSettings {
  /** Treat JSX names that match an @void-ds/react export as Void even without an import (snippets, the repo's own stories). */
  assumeVoid?: boolean;
  /** Extra module specifiers that re-export @void-ds/react (`@/ui`). */
  sources?: string[];
}

export interface VoidRule {
  meta: {
    type: 'problem' | 'suggestion';
    docs: { description: string; voidRule: string; url: string };
    fixable?: 'code';
    schema: [];
  };
  create(context: RuleContext): Record<string, (node: Node) => void>;
}
