import { describe, expect, test } from 'bun:test';

const dist = (p: string) => Bun.file(new URL(`../dist/${p}`, import.meta.url));
const names = (await Bun.file(new URL('../src/components.txt', import.meta.url)).text()).split(/\s+/).filter(Boolean);
const full = await dist('void.css').text();

describe('@void-ds/css bundle', () => {
  test('starts with the layer order and contains tokens, reset, base and every component in order', () => {
    expect(full.replace(/\/\*[\s\S]*?\*\//g, '').trimStart().startsWith('@layer void.reset, void.tokens, void.themes, void.base, void.components, void.utilities;')).toBe(true);
    const at = (s: string) => full.indexOf(s);
    expect(at('@void-ds/tokens/css/all')).toBeLessThan(at('./reset.css'));
    let last = at('./base.css');
    for (const n of names) {
      const i = at(`./components/${n}.css ──`);
      expect(i).toBeGreaterThan(last);
      last = i;
    }
  });

  test('modern CSS survives verbatim (no light-dark() lowering, @property kept)', () => {
    expect(full).toContain('light-dark(');
    expect(full).not.toContain('buncss');
    expect(full.match(/@property --_void-/g)?.length).toBe(19);
  });

  test('every rule outside @property / @keyframes / @media sits in a void.* layer', () => {
    const stripped = full.replace(/\/\*[\s\S]*?\*\//g, '');
    let depth = 0, i = 0;
    const top: string[] = [];
    while (i < stripped.length) {
      const open = stripped.indexOf('{', i), semi = stripped.indexOf(';', i);
      if (open < 0) break;
      if (depth === 0 && semi >= 0 && semi < open) { i = semi + 1; continue; }
      if (depth === 0) top.push(stripped.slice(i, open).trim());
      // skip the block
      let d = 1, j = open + 1;
      while (d && j < stripped.length) { if (stripped[j] === '{') d++; else if (stripped[j] === '}') d--; j++; }
      i = j;
    }
    for (const prelude of top) expect(prelude).toMatch(/^(@layer void\.|@property --_void-)/);
  });

  test('base paints the outermost themed element and every mode scope, at zero specificity', () => {
    expect(full).toContain(':where([data-void-brand]):not(:where([data-void-brand], [data-void-mode]) *)');
    expect(full).toMatch(/:where\(\[data-void-mode\]\)\s*\{\s*background-color: var\(--void-sys-color-surface-0\)/);
    // The toast viewport carries data-void-mode but is a transparent region over the page.
    expect(full).toMatch(/\.void-toast-viewport \{\s*background: none;/);
  });

  test('granular component files carry the shared rules first', async () => {
    for (const n of names) {
      const css = await dist(`components/${n}.css`).text();
      expect(css.indexOf('Tone mechanism')).toBeGreaterThan(-1);
    }
  });
});
