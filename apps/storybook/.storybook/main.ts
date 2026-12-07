import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const dist = (p: string) => fileURLToPath(new URL(`../../../packages/${p}`, import.meta.url));

// Stories live next to their components in packages/react, but import the BUILT
// package ('@void-ds/react' → dist) through the workspace — never source
// aliases (SPEC §10.3, fixes A6). Run `bun run build` at the root first.
const config: StorybookConfig = {
  stories: ['../../../packages/react/src/**/*.stories.tsx', '../../../packages/react/docs/**/*.mdx'],
  // addon-mcp serves Storybook's MCP server at http://localhost:6006/mcp while
  // `storybook dev` runs (SPEC-AGENTIC A5): stories-preview, docs-list/-show
  // from the components manifest. It's a contributor tool for this repo; app
  // agents use @void-ds/mcp.
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-mcp'],
  features: { componentsManifest: true },
  framework: { name: '@storybook/react-vite', options: {} },
  core: { disableTelemetry: true },
  // Bun's isolated installs don't hoist workspace packages to the root, so stories
  // under packages/react resolve '@void-ds/react' to its BUILT browser entry here.
  viteFinal: async (cfg) => ({
    ...cfg,
    resolve: { ...cfg.resolve, alias: [{ find: /^@void-ds\/react$/, replacement: dist('react/dist/browser/index.js') }, ...(Array.isArray(cfg.resolve?.alias) ? cfg.resolve.alias : [])] },
  }),
};
export default config;
