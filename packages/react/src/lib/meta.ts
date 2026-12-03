// Component manifest source (SPEC §9.1). One `<Name>.meta.ts` per component,
// merged by the build into dist/void.manifest.json for agents and docs.

export interface PropMeta {
  type: string;
  description: string;
  values?: readonly string[];
  default?: string;
  /** The data-* / aria-* attribute the prop maps to, if any. */
  attribute?: string;
}

export interface ComponentMeta {
  name: string;
  tier: 'T1' | 'T2' | 'T3' | 'T4';
  status: 'experimental' | 'stable' | 'deprecated';
  description: string;
  /** Radix primitive(s) the component wraps, if any. */
  radix?: string;
  /** Matching custom element in @void-ds/elements, if any. */
  element?: string;
  /** Stylesheet in @void-ds/css. */
  css: string;
  /** Root class and part classes. */
  anatomy: Record<string, string>;
  props: Record<string, PropMeta>;
  /** Visual / behaviour states that must have a story. */
  states: readonly string[];
  a11y: { keyboard?: Record<string, string>; notes: readonly string[] };
  do: readonly string[];
  dont: readonly string[];

  // ── v2 knowledge (SPEC-AGENTIC §3.1) ─────────────────────────────────────
  /** What the component is for, and when not to reach for it. */
  intent: IntentMeta;
  /** How it fits with other components. */
  composition?: CompositionMeta;
  /** Copy guidance local to this component. */
  content?: ContentMeta;
  /** Live examples: demo ids in apps/docs/src/demos ("button/Variants"). One source for docs and agents. */
  examples: readonly string[];
  /** Known misuses, each optionally tied to the rule that detects it. */
  antiPatterns?: readonly { id: string; description: string; rule?: string }[];
  deprecated?: { since: string; replacedBy: string; codemod?: string };
}

export interface IntentMeta {
  /** The user problem it solves, in one sentence. */
  purpose: string;
  useWhen: readonly string[];
  /** Situations where something else is right: `use` names a component or pattern id. */
  avoidWhen?: readonly { when: string; use: string }[];
  /** Components agents commonly confuse it with. */
  alternatives?: readonly string[];
}

export interface CompositionMeta {
  /** Providers or parents that must exist above it. */
  requires?: readonly string[];
  /** Named slots → the components they accept. */
  slots?: Readonly<Record<string, { accepts: readonly string[]; required?: boolean }>>;
  /** Components it is usually used with. */
  commonWith?: readonly string[];
}

export interface ContentMeta {
  /** How to write its label / text. */
  label?: string;
  examples?: readonly { good: string; bad: string; why: string }[];
}

export const defineMeta = <M extends ComponentMeta>(m: M): M => m;
