import type { CSSProperties } from 'react';
import type { ComponentVar } from '../generated/css-vars';

/** The tone vocabulary (SPEC §6.4): data-tone on tone-aware components. */
export type Tone = 'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * Typed per-instance customization (SPEC §7.2 rule 3):
 *   <Button style={{ '--void-button-bg': 'hotpink' } satisfies VoidCSSVars<'button'>} />
 * Only the component's own public variables are allowed.
 */
export type VoidCSSVars<C extends keyof ComponentVar> = CSSProperties & { [K in ComponentVar[C]]?: string | number };

/** Any public Void variable (sys tokens and component vars), for wider overrides. */
export type AnyVoidCSSVars = CSSProperties & { [K: `--void-${string}`]: string | number | undefined };
