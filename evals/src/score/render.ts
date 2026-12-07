// Headless render + axe for one workspace, run in its own process so agent
// code that hangs or crashes can't take the harness down.
//
//   bun evals/src/score/render.ts <workspace> <react|elements>
//
// Prints one JSON line: { rendered, error?, consoleErrors, violations: [{ id, impact, nodes, help }] }.
// happy-dom has no layout, so axe's color-contrast rule is off (the token
// contrast gate covers Void's own pairs); `region` is off because fixtures
// render a fragment of a page. Only WCAG A/AA rules run (see WCAG below).
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, variant] = process.argv.slice(2);
if (!dir || (variant !== 'react' && variant !== 'elements')) { console.error('usage: render.ts <workspace> <react|elements>'); process.exit(2); }

GlobalRegistrator.register({ url: 'http://localhost/' });
/** WCAG 2.x A and AA only: axe's best-practice rules (heading-order, landmark-one-main) are style opinions, not failures. */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const settle = () => new Promise((r) => setTimeout(r, 50));
const errors: string[] = [];
const origError = console.error;
console.error = (...a: unknown[]) => { errors.push(a.map(String).join(' ')); };

async function render(): Promise<void> {
  if (variant === 'react') {
    const { createRoot } = await import(join(dir!, 'node_modules/react-dom/client.js'));
    const { act } = await import(join(dir!, 'node_modules/react/index.js'));
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const App = (await import(join(dir!, 'src/App.tsx'))).default;
    if (typeof App !== 'function') throw new Error('src/App.tsx has no default export component');
    const host = document.createElement('div');
    host.id = 'root';
    document.body.append(host);
    await act(async () => { createRoot(host).render((await import(join(dir!, 'node_modules/react/index.js'))).createElement(App)); });
  } else {
    const html = readFileSync(join(dir!, 'index.html'), 'utf8');
    const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
    document.documentElement.lang = /<html\b[^>]*\blang=["']([^"']+)/i.exec(html)?.[1] ?? '';
    document.title = /<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? '';
    document.body.innerHTML = body.replace(/<script\b[\s\S]*?<\/script>/gi, '');
    await import(join(dir!, 'src/main.ts'));
  }
  await settle();
}

const result: { rendered: boolean; error?: string; consoleErrors: string[]; violations: { id: string; impact: string | null; nodes: number; help: string }[] } = { rendered: false, consoleErrors: [], violations: [] };
try {
  await render();
  result.rendered = true;
  const axe = (await import('axe-core')).default;
  const r = await axe.run(document.body, { runOnly: { type: 'tag', values: WCAG }, rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  result.violations = r.violations.map((v) => ({ id: v.id, impact: v.impact ?? null, nodes: v.nodes.length, help: v.help }));
} catch (e) {
  result.error = (e instanceof Error ? e.message : String(e)).slice(0, 500);
}
// React warnings (missing keys, bad DOM props) are reported, not fatal.
result.consoleErrors = errors.filter((e) => !/not wrapped in act/.test(e)).map((e) => e.slice(0, 300)).slice(0, 10);
console.error = origError;
process.stdout.write(JSON.stringify(result) + '\n');
await GlobalRegistrator.unregister();
process.exit(0);
