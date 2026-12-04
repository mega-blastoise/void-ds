import type { Decorator, Preview } from '@storybook/react-vite';
import { ThemeScope } from '@void-ds/react';
import '@void-ds/css';
import './force-states.css';
import { voidTheme } from './void-theme';

const BRANDS = ['signal', 'neon', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/**
 * The story canvas is a ThemeScope: data-void-brand / data-void-mode on a full-bleed
 * wrapper, and portalled overlays (Dialog, Menu, Select…) carry the same attributes.
 */
const withTheme: Decorator = (Story, ctx) => {
  const { brand, mode } = ctx.globals as { brand: string; mode: 'light' | 'dark' };
  return (
    <ThemeScope
      brand={brand}
      mode={mode}
      style={{ background: 'var(--void-sys-color-surface-0)', color: 'var(--void-sys-color-text)', padding: 'var(--void-sys-space-6)', minHeight: '100vh', boxSizing: 'border-box' }}
    >
      <Story />
    </ThemeScope>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    brand: { description: 'Void brand', toolbar: { title: 'Brand', icon: 'paintbrush', items: [...BRANDS], dynamicTitle: true } },
    mode: { description: 'Colour mode', toolbar: { title: 'Mode', icon: 'mirror', items: [...MODES], dynamicTitle: true } },
  },
  initialGlobals: { brand: 'signal', mode: 'light' },
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    docs: { theme: voidTheme('signal', 'light') },
    options: { storySort: { order: ['T1 Foundations', 'T2 Forms', 'T3 Overlays', 'T4 Navigation', 'T4 Feedback'] } },
    a11y: { test: 'error', config: { rules: [{ id: 'color-contrast', enabled: false }] } }, // contrast is gated at the token layer
    // Chromatic snapshots every story in every brand × mode (SPEC §10.3).
    chromatic: {
      modes: Object.fromEntries(BRANDS.flatMap((brand) => MODES.map((mode) => [`${brand} ${mode}`, { brand, mode }]))),
      delay: 150,
    },
  },
};
export default preview;
