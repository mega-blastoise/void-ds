// Knowledge model v2 (SPEC-AGENTIC §3). Component-level knowledge lives in the
// React metas (`*.meta.ts`, see @void-ds/react's ComponentMeta); everything
// above the component level lives here.

export type RuleLevel = 'MUST' | 'MUST_NOT' | 'SHOULD' | 'SHOULD_NOT';
export type RuleScope = 'app' | 'component-css' | 'tokens' | 'brand' | 'content' | 'a11y';

/** How a machine finds a violation (P3). `phase` marks checks that are specified but not built yet. */
export type RuleCheck =
  | { kind: 'eslint'; rule: string; phase?: string }
  | { kind: 'stylelint'; rule: string; phase?: string }
  | { kind: 'gate'; command: string; phase?: string }
  | { kind: 'axe'; rule: string; phase?: string }
  | { kind: 'judgement' };

export interface Rule {
  /** Stable; never renumbered or reused. */
  id: string;
  level: RuleLevel;
  scope: RuleScope[];
  /** One sentence. */
  text: string;
  /** Why, in one line. Link a decision for the long form. */
  rationale: string;
  /** Every check that enforces the rule (one or more). */
  checks: RuleCheck[];
  /** Short imperative fix hint, returned by validate. */
  fix?: string;
  examples: { bad: string; good: string }[];
  /** Rank for the always-on steering snippet; lower = more important. Omit to keep it out of T0. */
  steering?: number;
  decisions?: string[];
  since: string;
  deprecated?: string;
}

export interface Pattern {
  id: string;
  title: string;
  /** The problem the pattern solves (one sentence). */
  intent: string;
  components: string[];
  rules: string[];
  /** Demo id in apps/docs/src/demos ("patterns/SignIn"). Its source is the recipe. */
  demo: string;
  variants: ('react' | 'elements' | 'html')[];
  /** Known gaps in the system this pattern works around. */
  gaps: string[];
  order: number;
  body: string;
  file: string;
}

export interface Decision {
  id: string;            // "0001"
  slug: string;
  title: string;
  status: 'accepted' | 'superseded' | 'proposed';
  date: string;
  rules: string[];
  body: string;
  file: string;
}

export interface ContentGuide {
  id: string;
  title: string;
  description: string;
  rules: string[];
  body: string;
  file: string;
}
