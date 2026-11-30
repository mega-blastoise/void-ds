'use client';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MoonIcon, SunIcon } from '../../icons';
import type { BrandId } from '../../lib/theme-scope';
import { Segmented, SegmentedItem, type SegmentedProps } from '../Tabs';

export type ModePreference = 'light' | 'dark' | 'system';
export interface VoidTheme {
  brand: BrandId;
  mode: ModePreference;
  /** The mode actually in effect ("system" resolved via prefers-color-scheme). */
  resolvedMode: 'light' | 'dark';
  setBrand: (b: BrandId) => void;
  setMode: (m: ModePreference) => void;
}
const ThemeContext = createContext<VoidTheme | null>(null);

export interface VoidThemeProviderProps {
  children?: ReactNode;
  defaultBrand?: BrandId;
  defaultMode?: ModePreference;
  /** Controlled brand / mode. */
  brand?: BrandId;
  mode?: ModePreference;
  onBrandChange?: (b: BrandId) => void;
  onModeChange?: (m: ModePreference) => void;
  /** localStorage key; the same key the @void-ds/tokens theme-script reads. null disables persistence. */
  storageKey?: string | null;
  /** Element that carries the attributes (default: <html>). */
  target?: () => HTMLElement | null;
}

function readStored(key: string | null): { brand?: BrandId; mode?: ModePreference } {
  if (!key || typeof localStorage === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(key) ?? '{}'); } catch { return {}; }
}

/**
 * Sets data-void-brand / data-void-mode on <html> (or `target`) and persists the choice.
 * Themes are pure CSS: this provider only manages attributes. Pair it with
 * @void-ds/tokens/theme-script in <head> so the first paint is already themed.
 */
export function VoidThemeProvider({ children, defaultBrand = 'signal', defaultMode = 'system', brand: brandProp, mode: modeProp, onBrandChange, onModeChange, storageKey = 'void-ds-theme', target }: VoidThemeProviderProps) {
  const [stored] = useState(() => readStored(storageKey));
  const [brandState, setBrandState] = useState<BrandId>(stored.brand ?? defaultBrand);
  const [modeState, setModeState] = useState<ModePreference>(stored.mode ?? defaultMode);
  const brand = brandProp ?? brandState;
  const mode = modeProp ?? modeState;
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
    if (!mq) return;
    setSystemDark(mq.matches);
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const el = target?.() ?? document.documentElement;
    if (!el) return;
    el.setAttribute('data-void-brand', brand);
    if (mode === 'system') el.removeAttribute('data-void-mode');
    else el.setAttribute('data-void-mode', mode);
    if (storageKey) try { localStorage.setItem(storageKey, JSON.stringify({ brand, mode })); } catch { /* private mode */ }
  }, [brand, mode, storageKey, target]);

  const setBrand = useCallback((b: BrandId) => { setBrandState(b); onBrandChange?.(b); }, [onBrandChange]);
  const setMode = useCallback((m: ModePreference) => { setModeState(m); onModeChange?.(m); }, [onModeChange]);
  const value = useMemo<VoidTheme>(() => ({ brand, mode, resolvedMode: mode === 'system' ? (systemDark ? 'dark' : 'light') : mode, setBrand, setMode }), [brand, mode, systemDark, setBrand, setMode]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useVoidTheme(): VoidTheme {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useVoidTheme() must be used inside <VoidThemeProvider>');
  return ctx;
}

export interface ThemeSwitcherProps extends Omit<SegmentedProps, 'value' | 'defaultValue' | 'onValueChange'> {
  /** Which control to render. */
  control?: 'mode' | 'brand';
  /** Brand options (id → label) for control="brand". */
  brands?: Record<BrandId, string>;
  /** Include "System" in the mode control (default true). */
  system?: boolean;
}
/** Segmented control bound to VoidThemeProvider: light / dark / system, or the brand list. */
export function ThemeSwitcher({ control = 'mode', brands = { signal: 'Signal', neon: 'Neon', editorial: 'Editorial' }, system = true, ...props }: ThemeSwitcherProps) {
  const theme = useVoidTheme();
  if (control === 'brand') {
    return (
      <Segmented aria-label="Brand" value={theme.brand} onValueChange={theme.setBrand} {...props}>
        {Object.entries(brands).map(([id, label]) => <SegmentedItem key={id} value={id}>{label}</SegmentedItem>)}
      </Segmented>
    );
  }
  return (
    <Segmented aria-label="Colour mode" value={theme.mode} onValueChange={(v: string) => theme.setMode(v as ModePreference)} {...props}>
      <SegmentedItem value="light"><SunIcon />Light</SegmentedItem>
      <SegmentedItem value="dark"><MoonIcon />Dark</SegmentedItem>
      {system && <SegmentedItem value="system">System</SegmentedItem>}
    </Segmented>
  );
}
