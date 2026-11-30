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
}

export const defineMeta = <M extends ComponentMeta>(m: M): M => m;
