import { expect, test } from 'bun:test';

// Import the BUILT package (what consumers and Storybook get).
test('dist exports every element class and registers tags', async () => {
  const entry: string = '../dist/browser/index.js';
  const mod: Record<string, unknown> = await import(entry);
  for (const n of ['VoidButton', 'VoidBadge', 'VoidCard', 'VoidAlert', 'VoidSpinner', 'VoidSeparator', 'VoidProgress', 'VoidSwitch', 'VoidTabs', 'VoidTab', 'VoidTabPanel', 'VoidThemeSwitcher', 'define', 'VoidElement'])
    expect(typeof mod[n]).toBe('function');
  for (const tag of ['void-button', 'void-tabs', 'void-switch', 'void-theme-switcher']) expect(customElements.get(tag)).toBeDefined();
  const single: string = '../dist/browser/elements/badge.js';
  expect(typeof ((await import(single)) as Record<string, unknown>).VoidBadge).toBe('function');
});
