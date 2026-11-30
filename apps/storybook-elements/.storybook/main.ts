import type { StorybookConfig } from '@storybook/web-components-vite';
import { fileURLToPath } from 'node:url';

const pkg = (p: string) => fileURLToPath(new URL(`../../../packages/${p}`, import.meta.url));

// Stories import the BUILT @void-ds/elements (SPEC §10.3). Run `bun run build` first.
const config: StorybookConfig = {
  stories: ['../../../packages/elements/stories/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y'],
  framework: { name: '@storybook/web-components-vite', options: {} },
  core: { disableTelemetry: true },
  viteFinal: async (cfg) => ({
    ...cfg,
    resolve: { ...cfg.resolve, alias: [{ find: /^@void-ds\/elements$/, replacement: pkg('elements/dist/browser/index.js') }, ...(Array.isArray(cfg.resolve?.alias) ? cfg.resolve.alias : [])] },
  }),
};
export default config;
