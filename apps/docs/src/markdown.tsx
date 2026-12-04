// Markdown → React with Bun's built-in parser (Bun.markdown.react), mapped onto
// @void-ds/react. Native prose elements stay native (Prose styles them); these
// get a Void component instead:
//
//   > [!NOTE] / [!TIP] / [!WARNING] / [!DANGER]   → <Alert tone=…>
//   ```demo  button/Variants  ```                  → live demo island + its source
//   ```api   Button IconButton ```                 → API reference from the component manifest
//   ```rules scope:content ```                     → rules v2 from @void-ds/knowledge
//   `inline code`                                  → <Code>
//   ``` fenced ```                                 → <Pre>
//   ---                                            → <Separator>
//   ## Heading                                     → anchored heading (ids match the TOC)

import { Alert, Code, Pre, Separator, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@void-ds/react';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Api } from './api';
import { slugify } from './content';
import { Demo, type RenderContext } from './demo';
import { Rules } from './rules';

type P = { children?: ReactNode; language?: string; href?: string; [k: string]: unknown };

/** Visible text of a React subtree (for heading ids). */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf((node.props as P).children);
  return '';
}

const TONES = { NOTE: 'info', TIP: 'success', IMPORTANT: 'accent', WARNING: 'warning', CAUTION: 'danger', DANGER: 'danger' } as const;
const TITLES = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution', DANGER: 'Danger' } as const;

/** GitHub-style callouts: a blockquote whose first paragraph starts with [!KIND]. */
function Blockquote({ children }: P) {
  const blocks = Children.toArray(children);
  const first = blocks[0];
  if (isValidElement(first)) {
    const inline = Children.toArray((first.props as P).children);
    // the parser splits "[!NOTE]" into several text nodes; join the leading strings
    let lead = '';
    let i = 0;
    while (i < inline.length && typeof inline[i] === 'string') lead += inline[i++] as string;
    const m = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|DANGER)\]\s*/.exec(lead);
    if (m) {
      const kind = m[1] as keyof typeof TONES;
      const rest = [lead.slice(m[0].length).replace(/^\n/, ''), ...inline.slice(i)].filter((n) => n !== '');
      const body = [rest.length ? <p key="lead">{rest}</p> : null, ...blocks.slice(1)];
      return (
        <Alert tone={TONES[kind]} title={TITLES[kind]} className="docs-callout">
          {body}
        </Alert>
      );
    }
  }
  return <blockquote>{children}</blockquote>;
}

function heading(level: 2 | 3) {
  return function H({ children }: P) {
    const id = slugify(textOf(children));
    const Tag = `h${level}` as const;
    return (
      <Tag id={id} className="docs-anchor">
        {children}
        <a href={`#${id}`} className="docs-anchor__link" aria-label={`Link to “${textOf(children)}”`}>#</a>
      </Tag>
    );
  };
}

export function renderMarkdown(body: string, ctx: RenderContext): ReactElement {
  const components = {
    h2: heading(2),
    h3: heading(3),
    blockquote: Blockquote,
    hr: () => <Separator />,
    code: ({ children }: P) => <Code>{children}</Code>,
    table: ({ children }: P) => <Table size="sm" className="docs-table">{children}</Table>,
    thead: ({ children }: P) => <TableHeader>{children}</TableHeader>,
    tbody: ({ children }: P) => <TableBody>{children}</TableBody>,
    tr: ({ children }: P) => <TableRow>{children}</TableRow>,
    th: ({ children }: P) => <TableHead>{children}</TableHead>,
    td: ({ children }: P) => <TableCell>{children}</TableCell>,
    a: ({ href = '', children }: P) =>
      /^https?:/.test(href) ? <a href={href} rel="noreferrer" target="_blank">{children}</a> : <a href={href}>{children}</a>,
    pre: ({ language, children }: P) => {
      const text = textOf(children).replace(/\n$/, '');
      if (language === 'demo') return <Demo id={text.trim()} ctx={ctx} />;
      if (language === 'api') return <Api names={text.trim().split(/\s+/)} />;
      if (language === 'rules') return <Rules spec={text} />;
      return <Pre data-language={language || undefined}><code>{text}</code></Pre>;
    },
  };
  return Bun.markdown.react(body, components as never) as ReactElement;
}
