import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register({ url: 'http://localhost/' });
// Testing Library's auto-cleanup hooks into afterEach when globals exist.
const { cleanup } = await import('@testing-library/react');
const { afterEach } = await import('bun:test');
afterEach(() => cleanup());
