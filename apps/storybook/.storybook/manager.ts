import { addons } from 'storybook/manager-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { prefersDark, voidTheme, type Mode } from './void-theme';

// First paint follows the OS; afterwards the chrome tracks the Brand / Mode toolbar.
addons.setConfig({ theme: voidTheme('signal', prefersDark() ? 'dark' : 'light') });

addons.register('void-ds/theme-sync', (api) => {
  const apply = ({ globals }: { globals?: { brand?: string; mode?: Mode } }) => {
    if (globals?.brand || globals?.mode) api.setOptions({ theme: voidTheme(globals.brand, globals.mode) });
  };
  api.on(SET_GLOBALS, apply);
  api.on(GLOBALS_UPDATED, apply);
});
