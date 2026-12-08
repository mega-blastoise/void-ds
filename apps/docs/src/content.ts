// Content catalogue: every page is a Markdown file under content/.
//
//   content/index.md                    → /
//   content/<section>/_section.md       → section label + order (frontmatter only)
//   content/<section>/<page>.md         → /<section>/<page>/
//
// Frontmatter keys: title, description, order, status, eyebrow, layout.
//
// Knowledge pages come from @void-ds/knowledge (one source, SPEC-AGENTIC P1):
//   packages/knowledge/patterns/*.md   → /patterns/<id>/
//   packages/knowledge/decisions/*.md  → /decisions/<id>-<slug>/
//   packages/knowledge/content/*.md    → /foundations/<id>/

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { knowledgeRoot, loadContent, loadDecisions, loadPatterns, parseFrontmatter as parseKnowledge, str, type Decision, type Pattern } from '@void-ds/knowledge';

export interface Heading { id: string; text: string; level: 2 | 3 }
export interface Page {
  slug: string;
  url: string;
  file: string;
  section: string | null;
  title: string;
  description: string;
  order: number;
  status?: string;
  eyebrow?: string;
  layout: 'page' | 'home';
  body: string;
  headings: Heading[];
  meta: Record<string, string>;
  pattern?: Pattern;
  decision?: Decision;
}
export interface Section { id: string; title: string; order: number; pages: Page[] }
export interface Site { home: Page; sections: Section[]; pages: Page[] }

/** Minimal frontmatter: `key: value` lines between --- fences. Quotes are optional. */
export function parseFrontmatter(src: string): { meta: Record<string, string>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) return { meta: {}, body: src };
  const meta: Record<string, string> = {};
  for (const line of m[1]!.split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]!] = kv[2]!.trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: src.slice(m[0].length) };
}

/** Plain-text slug shared by the TOC and the heading renderer. */
export const slugify = (text: string): string =>
  text.toLowerCase().replace(/`/g, '').replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');

/** Strip inline Markdown so a heading's text matches what renders. */
const plain = (md: string) => md.replace(/`([^`]*)`/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

export function headingsOf(body: string): Heading[] {
  const out: Heading[] = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (fenced) continue;
    const h = /^(##|###)\s+(.+?)\s*$/.exec(line);
    if (h) {
      const text = plain(h[2]!);
      out.push({ id: slugify(text), text, level: h[1]!.length as 2 | 3 });
    }
  }
  return out;
}

function load(file: string, slug: string, section: string | null): Page {
  const { meta, body } = parseFrontmatter(readFileSync(file, 'utf8'));
  if (!meta.title) throw new Error(`${file}: frontmatter needs a title`);
  return {
    slug,
    url: slug === '' ? '/' : `/${slug}/`,
    file,
    section,
    title: meta.title,
    description: meta.description ?? '',
    order: Number(meta.order ?? 99),
    ...(meta.status ? { status: meta.status } : {}),
    ...(meta.eyebrow ? { eyebrow: meta.eyebrow } : {}),
    layout: meta.layout === 'home' ? 'home' : 'page',
    body,
    headings: headingsOf(body),
    meta,
  };
}

export function loadSite(root: string): Site {
  const home = load(join(root, 'index.md'), '', null);
  const sections: Section[] = [];
  for (const dir of readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!dir.isDirectory()) continue;
    const base = join(root, dir.name);
    const { meta } = parseFrontmatter(readFileSync(join(base, '_section.md'), 'utf8'));
    const pages = readdirSync(base)
      .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
      .map((f) => load(join(base, f), `${dir.name}/${f.replace(/\.md$/, '')}`, dir.name))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    sections.push({ id: dir.name, title: meta.title ?? dir.name, order: Number(meta.order ?? 99), pages });
  }
  addKnowledge(sections);
  sections.sort((a, b) => a.order - b.order);
  return { home, sections, pages: [home, ...sections.flatMap((s) => s.pages)] };
}

const sectionMeta = (dir: string) => parseKnowledge(readFileSync(join(knowledgeRoot, dir, '_section.md'), 'utf8')).meta;
const firstSentence = (md: string) => (/## Context\s+([^\n]+)/.exec(md)?.[1] ?? '').replace(/`/g, '').split(/(?<=\.)\s/)[0] ?? '';

function knowledgePage(slug: string, section: string, title: string, description: string, eyebrow: string, order: number, body: string, file: string): Page {
  return { slug, url: `/${slug}/`, file, section, title, description, eyebrow, order, layout: 'page', body, headings: headingsOf(body), meta: {} };
}

function addKnowledge(sections: Section[]) {
  const pm = sectionMeta('patterns');
  sections.push({
    id: 'patterns', title: str(pm.title, 'Patterns'), order: Number(str(pm.order, '99')),
    pages: loadPatterns().map((p) => ({ ...knowledgePage(`patterns/${p.id}`, 'patterns', p.title, p.intent, 'Pattern', p.order, p.body, p.file), pattern: p })),
  });
  const dm = sectionMeta('decisions');
  sections.push({
    id: 'decisions', title: str(dm.title, 'Decisions'), order: Number(str(dm.order, '99')),
    pages: loadDecisions().map((d) => ({
      ...knowledgePage(`decisions/${d.slug}`, 'decisions', d.title, firstSentence(d.body), `Decision ${d.id} · ${d.status} · ${d.date}`, Number(d.id), d.body, d.file),
      decision: d,
    })),
  });
  const foundations = sections.find((s) => s.id === 'foundations');
  for (const g of loadContent()) {
    foundations?.pages.push(knowledgePage(`foundations/${g.id}`, 'foundations', g.title, g.description, 'Foundations', 50, g.body, g.file));
  }
}
