// Loads the authored knowledge (SPEC-AGENTIC §3) from this package.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { list, parseFrontmatter, str } from './frontmatter';
import type { ContentGuide, Decision, Pattern } from './types';

export const knowledgeRoot = new URL('..', import.meta.url).pathname;
const mdFiles = (dir: string) => readdirSync(join(knowledgeRoot, dir)).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort();

export function loadPatterns(): Pattern[] {
  return mdFiles('patterns').map((f) => {
    const file = join(knowledgeRoot, 'patterns', f);
    const { meta, body } = parseFrontmatter(readFileSync(file, 'utf8'));
    return {
      id: str(meta.id), title: str(meta.title), intent: str(meta.intent),
      components: list(meta.components), rules: list(meta.rules), demo: str(meta.demo),
      variants: list(meta.variants) as Pattern['variants'], gaps: list(meta.gaps),
      order: Number(str(meta.order, '99')), body, file,
    };
  }).sort((a, b) => a.order - b.order);
}

export function loadDecisions(): Decision[] {
  return mdFiles('decisions').map((f) => {
    const file = join(knowledgeRoot, 'decisions', f);
    const { meta, body } = parseFrontmatter(readFileSync(file, 'utf8'));
    return {
      id: str(meta.id), slug: f.replace(/\.md$/, ''), title: str(meta.title),
      status: str(meta.status) as Decision['status'], date: str(meta.date), rules: list(meta.rules), body, file,
    };
  });
}

export function loadContent(): ContentGuide[] {
  return mdFiles('content').map((f) => {
    const file = join(knowledgeRoot, 'content', f);
    const { meta, body } = parseFrontmatter(readFileSync(file, 'utf8'));
    return { id: str(meta.id), title: str(meta.title), description: str(meta.description), rules: list(meta.rules), body, file };
  });
}
