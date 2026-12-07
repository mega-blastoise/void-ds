// voidFragment: how every fragment in the pack is defined. It returns an
// object shaped like @bundt/prev's FragmentDefinition (structurally: prev's
// defineFragment is an identity function, and importing prev at runtime pulls
// in bun:sqlite), with three things prev doesn't do for us:
//   1. props are parsed with the fragment's Zod schema, so defaults apply even
//      for intent compositions (prev passes `{}`) and bad props render an error
//      panel instead of throwing;
//   2. data is parsed per key the same way; missing data renders the empty state;
//   3. descriptions and tags come from Void's pattern intents.
import type { FragmentDefinition, LayoutHints } from '@bundt/prev';
import type { ReactNode } from 'react';
import { z } from 'zod';
import { PATTERNS } from './generated/patterns';
import { FragmentEmpty, FragmentError } from './shell';

/** One data input: the conventional prev data source id, and the shape the fragment accepts. */
export interface DataInput<S extends z.ZodType = z.ZodType> {
  /** Data source id prev's intent resolver binds by default (a source with this id, or one sharing a tag). */
  source: string;
  schema: S;
  /** Rendered with the empty state when missing (default true). */
  required?: boolean;
}

/** Attributes that make an element emit a prev interaction when clicked (prev's client delegates on these). */
export type InteractionAttrs = { 'data-prev-interaction': string; 'data-prev-payload': string };

export interface VoidFragmentSpec<P extends z.ZodObject, D extends Record<string, DataInput>, I extends Record<string, z.ZodType>> {
  id: string;
  name: string;
  /** Void pattern id (packages/knowledge/patterns) whose intent leads the description. */
  pattern?: string;
  /** What this fragment shows, appended to the pattern intent. */
  summary: string;
  tags: string[];
  /** Every field must have a default: intent compositions pass no props. */
  props: P;
  data: D;
  interactions: I;
  layoutHints?: LayoutHints;
  /** A complete, realistic example: used by tests, void_preview and the catalog. */
  example: { props?: z.input<P>; data: { [K in keyof D]?: z.input<D[K]['schema']> } };
  render(ctx: {
    props: z.output<P>;
    data: { [K in keyof D]: z.output<D[K]['schema']> | undefined };
    /** Spread onto a button or link: clicking it emits `name` with `payload` to the prev server. */
    on: <K extends keyof I & string>(name: K, payload: z.input<I[K]>) => InteractionAttrs;
  }): ReactNode;
}

/** A fragment as prev sees it, plus the Void spec it came from. */
export type VoidFragment = FragmentDefinition & { void: VoidFragmentSpec<z.ZodObject, Record<string, DataInput>, Record<string, z.ZodType>> };

export function describe(pattern: string | undefined, summary: string): string {
  const p = pattern ? PATTERNS[pattern] : undefined;
  if (pattern && !p) throw new Error(`unknown Void pattern "${pattern}"`);
  return p ? `${summary} ${p.intent}` : summary;
}

const issues = (e: z.ZodError) => e.issues.slice(0, 3).map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);

export function voidFragment<P extends z.ZodObject, D extends Record<string, DataInput>, I extends Record<string, z.ZodType>>(spec: VoidFragmentSpec<P, D, I>): VoidFragment {
  const on = (name: string, payload: unknown): InteractionAttrs => ({ 'data-prev-interaction': name, 'data-prev-payload': JSON.stringify(payload ?? {}) });
  return {
    id: spec.id,
    name: spec.name,
    description: describe(spec.pattern, spec.summary),
    tags: spec.tags,
    props: spec.props,
    data: Object.fromEntries(Object.entries(spec.data).map(([k, d]) => [k, { source: d.source }])),
    interactions: Object.fromEntries(Object.entries(spec.interactions).map(([k, payload]) => [k, { payload }])),
    ...(spec.layoutHints ? { layoutHints: spec.layoutHints } : {}),
    source: 'first-party',
    packageName: '@void-ds/prev',
    void: spec as unknown as VoidFragment['void'],
    render({ props, data }) {
      const p = spec.props.safeParse(props ?? {});
      if (!p.success) return <FragmentError title={`${spec.name}: invalid props`} details={issues(p.error)} />;
      const parsed: Record<string, unknown> = {};
      for (const [key, input] of Object.entries(spec.data)) {
        const raw = (data as Record<string, unknown> | undefined)?.[key];
        if (raw === undefined || raw === null) {
          if (input.required !== false) return <FragmentEmpty title={`No ${key} yet`} description={`Bind a data source to "${key}" to fill this ${spec.name.toLowerCase()}.`} />;
          continue;
        }
        const d = input.schema.safeParse(raw);
        if (!d.success) return <FragmentError title={`${spec.name}: "${key}" doesn't match`} details={issues(d.error)} />;
        parsed[key] = d.data;
      }
      return spec.render({ props: p.data, data: parsed as never, on: on as never });
    },
  } as VoidFragment;
}

// Shared schemas: closed enums from the @void-ds/react manifest (P5), no style passthrough.
export const Tone = z.enum(['accent', 'neutral', 'info', 'success', 'warning', 'danger']);
export const Primitive = z.union([z.string(), z.number(), z.boolean(), z.null()]);
export const Format = z.enum(['text', 'number', 'currency', 'percent', 'date', 'badge']);
export type Format = z.infer<typeof Format>;
