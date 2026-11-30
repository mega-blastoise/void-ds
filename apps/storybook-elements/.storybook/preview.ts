import type { Decorator, Preview } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@void-ds/css';
import '@void-ds/elements';
import './force-states.css';

const BRANDS = ['signal', 'neon', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

const withTheme: Decorator = (story, ctx) => {
  const { brand, mode } = ctx.globals as { brand: string; mode: string };
  return html`<div data-void-brand=${brand} data-void-mode=${mode} style="background: var(--void-sys-color-surface-0); color: var(--void-sys-color-text); padding: 1.5rem; min-height: 100vh; box-sizing: border-box">${story()}</div>`;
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
    a11y: { test: 'error', config: { rules: [{ id: 'color-contrast', enabled: false }] } },
    chromatic: { modes: Object.fromEntries(BRANDS.flatMap((brand) => MODES.map((mode) => [`${brand} ${mode}`, { brand, mode }]))), delay: 150 },
  },
};
export default preview;
