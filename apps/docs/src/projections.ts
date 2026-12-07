// Plain-text projections of the docs for agents and tools without MCP
// (SPEC-AGENTIC §4.4):
//   /<page>.md       each page as Markdown: demo fences → their source,
//                    api fences → prop/keyboard tables, rules fences → the rules
//   /llms.txt        an index (llmstxt.org): one line per page
//   /llms-full.txt   every page, concatenated
import { RULES } from '@void-ds/knowledge';
import type { Page, Site } from './content';
import { componentMeta } from './api';
import { demoSources } from './demo';

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

function apiMarkdown(names: string[]): string {
  return names.map((name) => {
    const m = componentMeta(name);
    if (!m) throw new Error(`api block: unknown component ${name}`);
    const out = [`### \`<${m.name}>\``, ''];
    if (m.intent?.purpose) out.push(`**${m.intent.purpose}** ${m.description ?? ''}`, '');
    if (m.intent?.useWhen?.length) out.push(`Use it for: ${m.intent.useWhen.join('; ')}.`);
    if (m.intent?.avoidWhen?.length) out.push(`Use something else: ${m.intent.avoidWhen.map((a) => `${a.when} → \`${a.use}\``).join('; ')}.`);
    const props = Object.entries(m.props ?? {});
    if (props.length) {
      out.push('', '| Prop | Type | Default | Description |', '|---|---|---|---|');
      for (const [k, p] of props) out.push(`| \`${k}\` | ${cell(p.values ? p.values.map((v) => `\`${JSON.stringify(v)}\``).join(' ') : `\`${p.type ?? '—'}\``)} | ${p.default !== undefined ? `\`${p.default}\`` : '—'} | ${cell(`${p.description ?? ''}${p.attribute ? ` Sets \`${p.attribute}\`.` : ''}`)} |`);
    }
    const keys = Object.entries(m.a11y?.keyboard ?? {});
    if (keys.length) out.push('', '| Keys | Action |', '|---|---|', ...keys.map(([k, v]) => `| ${cell(k)} | ${cell(v)} |`));
    if (m.a11y?.notes?.length) out.push('', ...m.a11y.notes.map((n) => `- ${n}`));
    if (m.do?.length) out.push('', ...m.do.map((d) => `- Do: ${d}`));
    if (m.dont?.length) out.push(...m.dont.map((d) => `- Don't: ${d}`));
    if (m.anatomy) out.push('', `Anatomy: ${Object.entries(m.anatomy).map(([k, v]) => `${k} \`${v}\``).join(', ')}`);
    return out.join('\n');
  }).join('\n\n');
}

function rulesMarkdown(spec: string): string {
  const words = spec.split(/\s+/).filter(Boolean);
  const scope = words.find((w) => w.startsWith('scope:'))?.slice(6);
  const ids = words.filter((w) => !w.includes(':'));
  return RULES.filter((r) => !r.deprecated && (!scope || r.scope.includes(scope as never)) && (!ids.length || ids.includes(r.id)))
    .map((r) => `- **${r.level.replace('_', ' ')}** ${r.text} (ID: \`${r.id}\`). ${r.rationale ?? ''} Fix: ${r.fix ?? ''}`.trim()).join('\n');
}

/** A page's Markdown with every custom fence expanded. */
export function pageMarkdown(page: Page): string {
  const body = page.body.replace(/^```(demo|api|rules)\n([\s\S]*?)^```$/gm, (_, kind: string, text: string) => {
    if (kind === 'demo') {
      const [file, name] = text.trim().split('/') as [string, string];
      const src = demoSources(file).get(name);
      if (!src) throw new Error(`demo block: unknown demo ${text.trim()}`);
      return '```tsx\n' + src + '\n```';
    }
    return kind === 'api' ? apiMarkdown(text.trim().split(/\s+/)) : rulesMarkdown(text);
  });
  return `# ${page.title}\n\n> ${page.description}\n\n${body.trim()}\n`;
}

/** /components/button/ → /components/button.md; / → /index.md */
export const mdPath = (url: string) => (url === '/' ? '/index.md' : `${url.replace(/\/$/, '')}.md`);

export function llmsTxt(site: Site, origin = ''): string {
  const line = (p: Page) => `- [${p.title}](${origin}${mdPath(p.url)}): ${p.description}`;
  return [
    '# Void DS',
    '',
    `> ${site.home.description}`,
    '',
    'Every page is available as Markdown at the URLs below; /llms-full.txt has all of them in one file. Coding agents get more from the MCP server (`npx @void-ds/mcp`) and from `void-ds check`.',
    '',
    ...site.sections.flatMap((s) => [`## ${s.title}`, '', ...s.pages.map(line), '']),
  ].join('\n');
}

export function llmsFullTxt(site: Site): string {
  return [site.home, ...site.sections.flatMap((s) => s.pages)].map(pageMarkdown).join('\n\n---\n\n');
}
