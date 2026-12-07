// Static build for the Void DS docs.
//
//   bun build.tsx           → dist/ (one index.html per Markdown page + assets,
//                             plus <page>.md, llms.txt and llms-full.txt for agents)
//
// Pages are React-rendered on the server from content/**/*.md; demo islands and
// the theme switcher hydrate from a single client bundle. The build fails on an
// unknown demo / api block or an internal link that points at no page.

import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { themeScript } from '@void-ds/tokens';
import { renderToString } from 'react-dom/server';
import { loadSite, type Page, type Site } from './src/content';
import { Island, type RenderContext } from './src/demo';
import { DocPage, HomePage, type Assets } from './src/layout';
import { renderMarkdown } from './src/markdown';
import { llmsFullTxt, llmsTxt, mdPath, pageMarkdown } from './src/projections';
import { indexSite } from './src/xref';

const here = (p: string) => new URL(p, import.meta.url).pathname;
const OUT = here('dist');

// Where the site is served. Pages are written with root-absolute links; for a
// sub-path host (GitHub Pages: /void-ds/) set DOCS_BASE and every root-absolute
// href/src is prefixed at write time. DOCS_ORIGIN makes llms.txt links absolute.
const BASE = (process.env.DOCS_BASE ?? '/').replace(/\/?$/, '/');
const ORIGIN = (process.env.DOCS_ORIGIN ?? '').replace(/\/$/, '');

/** Prefix root-absolute href/src attributes with the base path. */
export function rebase(html: string, base = BASE): string {
  if (base === '/') return html;
  return html.replace(/(\s(?:href|src)=")\/(?!\/)/g, `$1${base}`);
}

async function bundleClient(): Promise<string> {
  const r = await Bun.build({
    entrypoints: [here('src/client.tsx')],
    outdir: join(OUT, 'assets'),
    target: 'browser',
    format: 'esm',
    minify: true,
    naming: 'client-[hash].js',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  if (!r.success) throw new AggregateError(r.logs, 'client bundle failed');
  return '/assets/' + r.outputs[0]!.path.split('/').at(-1);
}

async function copyCss(): Promise<string[]> {
  const voidCss = Bun.resolveSync('@void-ds/css', here('.'));
  await cp(join(dirname(voidCss), 'void.min.css'), join(OUT, 'assets/void.css'));
  await cp(here('src/site.css'), join(OUT, 'assets/site.css'));
  await cp(here('src/favicon.svg'), join(OUT, 'assets/favicon.svg'));
  return ['/assets/void.css', '/assets/site.css'];
}

export function renderPage(site: Site, page: Page, assets: Assets): string {
  const ctx: RenderContext = { islands: 0 };
  const body = renderMarkdown(page.body, ctx);
  const el =
    page.layout === 'home'
      ? <HomePage site={site} page={page} assets={assets} body={body} hero={page.meta.hero ? <Island id={page.meta.hero} ctx={ctx} className="docs-hero__demo" /> : null} />
      : <DocPage site={site} page={page} assets={assets} body={body} />;
  return '<!doctype html>' + renderToString(el);
}

function checkLinks(site: Site, html: Map<string, string>): string[] {
  const known = new Set(site.pages.map((p) => p.url));
  const errors: string[] = [];
  for (const [url, doc] of html) {
    const ids = new Set([...doc.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, href] of doc.matchAll(/\shref="([^"]+)"/g)) {
      if (!href || /^(https?:|mailto:)/.test(href) || href.startsWith('/assets/') || /^\/llms(-full)?\.txt$/.test(href)) continue;
      const [path, hash] = href.split('#') as [string, string | undefined];
      if (path && !known.has(path)) errors.push(`${url}: link to unknown page ${href}`);
      if (!path && hash && !ids.has(hash)) errors.push(`${url}: link to missing anchor #${hash}`);
    }
  }
  return errors;
}

export async function build(): Promise<{ pages: number; ms: number }> {
  const t0 = performance.now();
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, 'assets'), { recursive: true });
  const site = loadSite(here('content'));
  indexSite(site);
  const assets: Assets = { css: await copyCss(), js: await bundleClient(), themeScript };

  const html = new Map<string, string>();
  for (const page of site.pages) html.set(page.url, renderPage(site, page, assets));
  const broken = checkLinks(site, html);
  if (broken.length) throw new Error(`broken links:\n  ${broken.join('\n  ')}`);

  for (const [url, doc] of html) await Bun.write(join(OUT, url, 'index.html'), rebase(doc));
  // Markdown projections for agents (SPEC-AGENTIC §4.4)
  for (const page of site.pages) await Bun.write(join(OUT, mdPath(page.url)), pageMarkdown(page));
  await Bun.write(join(OUT, 'llms.txt'), llmsTxt(site, ORIGIN ? ORIGIN + BASE.slice(0, -1) : BASE.slice(0, -1)));
  // JSON Schemas, so their $id URLs resolve.
  await cp(Bun.resolveSync('@void-ds/react/manifest.schema.json', here('.')), join(OUT, 'schemas/void.manifest.schema.json'));
  await cp(here('../../packages/knowledge/schemas/knowledge.schema.json'), join(OUT, 'schemas/knowledge.schema.json'));
  await Bun.write(join(OUT, 'llms-full.txt'), llmsFullTxt(site));
  const notFound: Page = { ...site.home, url: '/404/', slug: '404', section: null, layout: 'page', title: 'Page not found', description: 'That page isn’t in the catalogue.', body: '[Back to the introduction](/)\n', headings: [], meta: {} };
  await Bun.write(join(OUT, '404.html'), rebase(renderPage(site, notFound, assets)));
  return { pages: html.size, ms: Math.round(performance.now() - t0) };
}

if (import.meta.main) {
  const { pages, ms } = await build();
  console.log(`✓ docs: ${pages} pages → dist/ in ${ms}ms`);
}
