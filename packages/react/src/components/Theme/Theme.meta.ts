import { defineMeta } from '../../lib/meta';
export const ThemeSwitcherMeta = defineMeta({ name: 'ThemeSwitcher', tier: 'T4', status: 'stable', radix: 'ToggleGroup', element: 'void-theme-switcher', css: '@void-ds/css/components/tabs.css',
  description: 'Segmented control bound to VoidThemeProvider: light / dark / system, or brand. Writes data-void-brand / data-void-mode and persists the choice (same key as the theme-script).',
  anatomy: { root: '.void-segmented', item: '.void-segmented__item' },
  props: { control: { type: "'mode' | 'brand'", values: ['mode', 'brand'], default: 'mode', description: 'Which setting to switch.' }, system: { type: 'boolean', default: 'true', description: 'Offer "System".' } },
  states: ['on', 'off', 'hover', 'focus'], a11y: { keyboard: { '← →': 'move', 'Space / Enter': 'select' }, notes: ['A labelled toggle group (aria-label "Colour mode" / "Brand").'] },
  do: ['Inline @void-ds/tokens/theme-script in <head> to avoid a flash on load.'], dont: ["Don't set data-void-* attributes elsewhere on <html> when using the provider."],
  intent: {
    purpose: 'Let people choose the brand or colour mode.',
    useWhen: ['App and site headers', 'Settings pages'],
    alternatives: ['Segmented'],
  },
  composition: {
    requires: ['VoidThemeProvider'],
  },
  examples: ['theme/Switchers'],
});
