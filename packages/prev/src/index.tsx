// @void-ds/prev: Void DS as the visual language of @bundt/prev (SPEC-AGENTIC §7.2).
// Load @void-ds/css and @void-ds/prev/frame.css once, or use voidFragments({ css })
// from @void-ds/prev/server to inline them into prev's own frames.
import type { BrandId, Mode } from '@void-ds/react';
import { ThemeScope } from '@void-ds/react';
import type { VoidFragment } from './define';
import { VOID_FRAGMENTS } from './fragments/index';

export { voidFragment, describe, Tone, Primitive, Format, type DataInput, type InteractionAttrs, type VoidFragment, type VoidFragmentSpec } from './define';
export * from './fragments/index';
export { VoidFrame, previewFrame, type FrameLike, type FramePosition, type PreviewComposition, type VoidFrameProps } from './frame';
export { FragmentEmpty, FragmentError, FragmentSkeleton, FrameLoading } from './shell';
export { formatValue, labelFor } from './format';

export interface VoidFragmentsOptions {
  /** Wrap every fragment in a ThemeScope with this brand / mode (for prev's stock frames, which have no theme hook). */
  brand?: BrandId;
  mode?: Mode;
  /** CSS to hoist into the frame's <head> once (React 19 style hoisting), e.g. voidCss() from @void-ds/prev/server. */
  css?: string;
  /** Only these fragment ids. */
  only?: readonly string[];
}

/**
 * The fragment pack for createPrevServer({ fragments }). With no options the
 * fragments are returned as is (the host loads the CSS and sets the theme).
 */
export function voidFragments(options: VoidFragmentsOptions = {}): VoidFragment[] {
  const picked = VOID_FRAGMENTS.filter((f) => !options.only || options.only.includes(f.id));
  const { brand, mode, css } = options;
  if (!brand && !mode && !css) return [...picked];
  return picked.map((f) => ({
    ...f,
    render: (ctx: Parameters<VoidFragment['render']>[0]) => (
      <>
        {css ? <style href="void-ds-prev" precedence="void">{css}</style> : null}
        {brand || mode ? <ThemeScope {...(brand ? { brand } : {})} {...(mode ? { mode } : {})}>{f.render(ctx)}</ThemeScope> : f.render(ctx)}
      </>
    ),
  }));
}
