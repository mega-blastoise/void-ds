// The bundled knowledge snapshot (scripts/gen-data.ts). Bun.build inlines the
// JSON, so the published server never touches the network or the monorepo.
import raw from "../.generated/data.json" with { type: "json" };

export interface Prop {
  type?: string;
  values?: string[];
  default?: unknown;
  attribute?: string;
  description?: string;
  required?: boolean;
}
export interface Component {
  name: string;
  tier: string;
  status: string;
  radix?: string;
  element?: string;
  css: string;
  description: string;
  anatomy?: Record<string, string>;
  props: Record<string, Prop>;
  states: string[];
  a11y?: { keyboard?: Record<string, string>; notes?: string[]; role?: string };
  do?: string[];
  dont?: string[];
  intent?: {
    purpose: string;
    useWhen?: string[];
    avoidWhen?: { when: string; use: string }[];
    alternatives?: string[];
  };
  composition?: {
    slots?: Record<string, { accepts: string[]; required?: boolean }>;
    parent?: string[];
    children?: string[];
  };
  content?: Record<string, string>;
  examples?: string[];
  antiPatterns?: { id: string; description: string }[];
  deprecated?: string;
  tokens: { reads: string[] };
  cssVars: string[];
  exampleSources: Record<string, string>;
}
export interface Rule {
  id: string;
  level: "MUST" | "MUST_NOT" | "SHOULD" | "SHOULD_NOT";
  scope: string[];
  text: string;
  rationale: string;
  checks: { kind: string; rule?: string; command?: string }[];
  fix?: string;
  examples: { bad: string; good: string }[];
  steering?: number;
  decisions?: string[];
  since: string;
}
export interface Pattern {
  id: string;
  title: string;
  intent: string;
  components: string[];
  rules: string[];
  demo: string;
  variants: string[];
  gaps: string[];
  order: number;
  body: string;
  source: string;
  code: { react?: string; html?: string };
}
export interface Token {
  name: string;
  tier: string;
  type: string;
  description: string;
  value?: string;
  values?: Record<string, string>;
}
export interface Doc {
  path: string;
  title: string;
  description: string;
  body: string;
}
export interface Data {
  version: string;
  brands: {
    id: string;
    name: string;
    tagline: string;
    isDefault: boolean;
    fonts: Record<string, string>;
  }[];
  modes: string[];
  overview: string;
  components: Component[];
  rules: Rule[];
  patterns: Pattern[];
  /** @void-ds/prev fragment catalog (packages/prev/dist/fragments.json). */
  fragments: PrevFragment[];
  decisions: {
    id: string;
    slug: string;
    title: string;
    status: string;
    rules: string[];
    body: string;
  }[];
  content: {
    id: string;
    title: string;
    description: string;
    rules: string[];
    body: string;
  }[];
  gaps: { pattern: string; gap: string }[];
  tokens: Token[];
  colors: Record<string, Record<string, Record<string, string>>>;
  pairs: { fg: string; bg: string; min: number; label: string }[];
  docs: Doc[];
  design: string;
  migrations: {
    from: string;
    to: string;
    summary?: string;
    steps: string[];
    codemods: string[];
    renamed: Record<string, string>;
  }[];
}

export interface PrevFragment {
  id: string;
  name: string;
  description: string;
  tags: string[];
  pattern: string | null;
  props: Record<string, unknown>;
  data: Record<string, { source: string; required: boolean; schema: Record<string, unknown> }>;
  interactions: Record<string, Record<string, unknown>>;
  layoutHints: Record<string, unknown> | null;
  example: { props?: Record<string, unknown>; data: Record<string, unknown> };
}

export const DATA = raw as unknown as Data;
export const BRANDS = DATA.brands.map((b) => b.id);
export const DEFAULT_BRAND =
  DATA.brands.find((b) => b.isDefault)?.id ?? BRANDS[0]!;
export const MODES = ["light", "dark"] as const;
export type Mode = (typeof MODES)[number];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const component = (name: string) =>
  DATA.components.find((c) => norm(c.name) === norm(name));
export const pattern = (id: string) =>
  DATA.patterns.find(
    (p) =>
      p.id === id ||
      norm(p.title) === norm(id) ||
      norm(p.demo.split("/")[1] ?? "") === norm(id),
  );
export const rule = (id: string) =>
  DATA.rules.find((r) => r.id === id.toUpperCase());

/** "Did you mean" from a list of names (smallest edit distance, then prefix). */
export function closest(name: string, names: string[], n = 3): string[] {
  const a = norm(name);
  const dist = (b: string) => {
    const d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]!;
      d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const t = d[j]!;
        d[j] = Math.min(
          d[j]! + 1,
          d[j - 1]! + 1,
          prev + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
        prev = t;
      }
    }
    return d[b.length]! - (b.startsWith(a) || a.startsWith(b) ? 2 : 0);
  };
  return [...names].sort((x, y) => dist(norm(x)) - dist(norm(y))).slice(0, n);
}
