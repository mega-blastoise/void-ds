'use client';
import { createContext, use, type ComponentPropsWithRef } from 'react';

export type BrandId = string;
export type Mode = 'light' | 'dark';
interface Scope { brand?: BrandId | undefined; mode?: Mode | undefined }

const ScopeContext = createContext<Scope>({});

export interface ThemeScopeProps extends ComponentPropsWithRef<'div'> {
  brand?: BrandId;
  mode?: Mode;
}

/**
 * A nested theme boundary (SPEC §5.5, §7.4): sets data-void-brand / data-void-mode
 * on a wrapper and tells portalled descendants (Select, Dialog, Menu…) to carry
 * the same attributes, so overlays match the subtree that opened them.
 */
export function ThemeScope({ brand, mode, ...props }: ThemeScopeProps) {
  const parent = use(ScopeContext);
  const scope = { brand: brand ?? parent.brand, mode: mode ?? parent.mode };
  return (
    <ScopeContext value={scope}>
      <div data-void-brand={brand} data-void-mode={mode} {...props} />
    </ScopeContext>
  );
}

/** Attributes for portal content: the nearest ThemeScope's brand/mode, if any. */
export function useScopeAttrs(): { 'data-void-brand'?: string; 'data-void-mode'?: string } {
  const { brand, mode } = use(ScopeContext);
  return { ...(brand && { 'data-void-brand': brand }), ...(mode && { 'data-void-mode': mode }) };
}

export { ScopeContext as ThemeScopeContext };
