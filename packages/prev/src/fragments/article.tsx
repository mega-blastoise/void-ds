import { Avatar, Container, Eyebrow, Heading, Prose, Stack, Text } from '@void-ds/react';
import type { ReactNode } from 'react';
import { z } from 'zod';
import { voidFragment, type VoidFragment } from '../define';
import { formatValue } from '../format';

const Article = z.object({
  title: z.string(),
  eyebrow: z.string().optional(),
  author: z.string().optional(),
  date: z.union([z.string(), z.number()]).optional(),
  /** Plain text: blank lines split paragraphs, "## " starts a heading, "- " a list item. No HTML. */
  body: z.string(),
});

/** Plain text → Prose children. Deliberately tiny: no HTML, no links, nothing to sanitise. */
function blocks(body: string): ReactNode[] {
  return body.split(/\n{2,}/).map((block, i) => {
    const lines = block.split('\n');
    if (block.startsWith('## ')) return <h2 key={i}>{block.slice(3)}</h2>;
    if (lines.every((l) => l.startsWith('- '))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
    return <p key={i}>{block}</p>;
  });
}

export const article: VoidFragment = voidFragment({
  id: 'void-article',
  name: 'Article',
  pattern: 'long-form-article',
  summary: 'Long-form reading content (a post, a changelog entry, a help page) with a byline. Best in the Editorial brand.',
  tags: ['article', 'post', 'blog', 'reading', 'content', 'docs', 'changelog', 'help', 'text'],
  props: z.object({ size: z.enum(['sm', 'md', 'lg']).default('md') }),
  data: { article: { source: 'article', schema: Article } },
  interactions: {},
  layoutHints: { minWidth: '60%', priority: 'primary' },
  example: {
    data: {
      article: {
        eyebrow: 'Changelog',
        title: 'A calmer checkout',
        author: 'Ada Lovelace',
        date: '2026-12-01',
        body: 'Checkout now fits on one screen. We removed three steps and every field that we could fill for you.\n\n## What changed\n\n- Saved cards appear first\n- Tax is shown before you pay\n\nTell us what still slows you down.',
      },
    },
  },
  render({ props, data }) {
    const a = data.article!;
    const initials = a.author?.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    return (
      <Container size="sm" asChild>
        <article>
          <Stack gap={4}>
            <Stack gap={2}>
              {a.eyebrow ? <Eyebrow>{a.eyebrow}</Eyebrow> : null}
              <Heading level={1} size={2}>{a.title}</Heading>
              {a.author || a.date ? (
                <Stack direction="row" gap={2}>
                  {initials ? <Avatar size="sm" fallback={initials} /> : null}
                  <Text size="sm" tone="muted">{[a.author, a.date !== undefined ? formatValue(a.date, 'date') : undefined].filter(Boolean).join(' · ')}</Text>
                </Stack>
              ) : null}
            </Stack>
            <Prose size={props.size}>{blocks(a.body)}</Prose>
          </Stack>
        </article>
      </Container>
    );
  },
});
