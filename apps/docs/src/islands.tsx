'use client';
// Islands: components rendered on the server AND re-rendered in the browser.
// Shared by the page renderer (build.ts) and the client entry (client.tsx).

import { ThemeSwitcher, VoidThemeProvider } from '@void-ds/react';

/** Brand + mode switchers. Persists to localStorage('void-ds-theme'); the theme script restores it pre-paint. */
export function ThemeControls() {
  return (
    <VoidThemeProvider>
      <div className="docs-theme-controls">
        <ThemeSwitcher control="brand" />
        <ThemeSwitcher control="mode" />
      </div>
    </VoidThemeProvider>
  );
}
