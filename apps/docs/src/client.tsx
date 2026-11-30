// Browser entry: hydrate demo islands, mount the theme controls.
import { createRoot, hydrateRoot } from 'react-dom/client';
import { demos } from './demos';
import { ThemeControls } from './islands';

for (const el of document.querySelectorAll<HTMLElement>('[data-island="demo"]')) {
  const [file, name] = (el.dataset.demo ?? '').split('/') as [string, string];
  const Comp = (demos as Record<string, Record<string, unknown>>)[file]?.[name] as (() => React.ReactNode) | undefined;
  if (!Comp) continue;
  hydrateRoot(el, <Comp />, {
    identifierPrefix: el.dataset.prefix ?? '',
    // surfaced on the DOM so the smoke test (test/site.test.ts) and devtools can see mismatches
    onRecoverableError: (error) => {
      el.dataset.hydrationError = String((error as Error)?.message ?? error).slice(0, 200);
      console.error(error);
    },
  });
  el.dataset.hydrated = '';
}

// The server can't know the stored theme, so this island renders fresh (no hydration mismatch).
const theme = document.querySelector<HTMLElement>('[data-island="theme"]');
if (theme) createRoot(theme, { identifierPrefix: 'theme-' }).render(<ThemeControls />);
