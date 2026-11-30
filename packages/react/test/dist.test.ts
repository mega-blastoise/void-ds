import { describe, expect, test } from 'bun:test';

// Import the BUILT package (what consumers and Storybook get), not src.
describe('dist', () => {
  test('every public export resolves to a defined value', async () => {
    const entry: string = '../dist/node/index.js';
    const mod: Record<string, unknown> = await import(entry);
    const names = Object.keys(mod);
    expect(names.length).toBeGreaterThan(60);
    for (const n of names) expect(mod[n]).toBeDefined();
    for (const n of ['Button', 'IconButton', 'Card', 'Field', 'Input', 'Select', 'SelectContent', 'Checkbox', 'RadioGroup', 'Switch', 'ThemeScope', 'cx', 'ButtonMeta'])
      expect(typeof mod[n]).not.toBe('undefined');
  });

  test("'use client' is the first statement of every Radix/context module and absent elsewhere", async () => {
    const glob = new Bun.Glob('**/*.js');
    const root = new URL('../dist/browser/', import.meta.url).pathname;
    for (const f of glob.scanSync(root)) {
      const js = await Bun.file(root + f).text();
      const src = Bun.file(new URL(`../src/${f.replace(/\.js$/, '.tsx')}`, import.meta.url));
      const srcText = (await src.exists()) ? await src.text() : await Bun.file(new URL(`../src/${f.replace(/\.js$/, '.ts')}`, import.meta.url)).text();
      const wants = /^\s*['"]use client['"]/.test(srcText);
      expect([f, /^['"]use client['"]/.test(js.trimStart())]).toEqual([f, wants]);
      expect(js).not.toContain('jsxDEV');
    }
  });
});
