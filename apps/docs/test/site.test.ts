// The docs catalogue stays complete and honest:
// - the site builds (unknown demos / api blocks / broken internal links throw),
// - every demo export is used by some page (no dead examples),
// - every component in @void-ds/react's manifest is documented by an api block.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { componentNames } from '../src/api';
import { loadSite } from '../src/content';
import { demos } from '../src/demos';
import { build, rebase } from '../build';

const site = loadSite(new URL('../content', import.meta.url).pathname);
const fences = (lang: string) =>
  site.pages.flatMap((p) => [...p.body.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].flatMap((m) => m[1]!.trim().split(/\s+/)));

describe('docs', () => {
  test('builds every page', async () => {
    const { pages } = await build();
    expect(pages).toBe(site.pages.length);
    const html = readFileSync(new URL('../dist/components/button/index.html', import.meta.url), 'utf8');
    expect(html).toContain('class="void-prose docs-prose"');
    expect(html).toContain('data-island="demo"');
  }, 60_000); // a full site build; slow when turbo runs every suite in parallel

  test('every demo is used', () => {
    const used = new Set([...fences('demo'), ...site.pages.map((p) => p.meta.hero).filter(Boolean)]);
    const defined = Object.entries(demos).flatMap(([file, mod]) => Object.keys(mod).map((name) => `${file}/${name}`));
    expect(defined.filter((d) => !used.has(d))).toEqual([]);
  });

  test('every manifest component has an API section', () => {
    const documented = new Set(fences('api'));
    expect(componentNames().filter((n) => !documented.has(n))).toEqual([]);
  });

  test('every page has a title and description', () => {
    for (const p of site.pages) expect({ url: p.url, ok: !!p.title && !!p.description }).toEqual({ url: p.url, ok: true });
  });
});

describe('agent projections (SPEC-AGENTIC §4.4)', () => {
  const dist = (p: string) => readFileSync(new URL(`../dist${p}`, import.meta.url), 'utf8');
  test('llms.txt indexes every page; each page has a Markdown twin with fences expanded', async () => {
    const { mdPath } = await import('../src/projections');
    const index = dist('/llms.txt');
    for (const page of site.pages.filter((p) => p.url !== '/')) expect(index).toContain(`](${mdPath(page.url)})`);
    for (const page of site.pages) {
      const md = dist(mdPath(page.url));
      expect(md.startsWith(`# ${page.title}`)).toBe(true);
      expect(md).not.toMatch(/^```(demo|api|rules)$/m);
    }
    const button = dist('/components/button.md');
    expect(button).toContain('```tsx');
    expect(button).toContain('| `variant` |');
    expect(dist('/llms-full.txt')).toContain('# Button');
  });
});

describe('hosting under a sub-path (GitHub Pages)', () => {
  test('rebase prefixes root-absolute href/src only', () => {
    const html = '<a href="/components/">x</a><script src="/assets/c.js"></script><a href="https://x.dev/">y</a><a href="#top">z</a><img src="//cdn/x.png">';
    expect(rebase(html, '/void-ds/')).toBe('<a href="/void-ds/components/">x</a><script src="/void-ds/assets/c.js"></script><a href="https://x.dev/">y</a><a href="#top">z</a><img src="//cdn/x.png">');
    expect(rebase(html, '/')).toBe(html);
  });
  test('JSON Schemas are published so their $id URLs resolve', () => {
    for (const f of ['void.manifest.schema.json', 'knowledge.schema.json'])
      expect(JSON.parse(readFileSync(new URL(`../dist/schemas/${f}`, import.meta.url), 'utf8')).$id).toBe(`https://mega-blastoise.github.io/void-ds/schemas/${f}`);
  });
});
