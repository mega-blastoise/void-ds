import { defineMeta } from '../../lib/meta';
export const ProseMeta = defineMeta({ name: 'Prose', tier: 'T1', status: 'stable', element: 'void-prose', css: '@void-ds/css/components/prose.css',
  description: 'Element-styled container for long-form markup. Editorial tunes the --void-sys-prose-* reading tokens.',
  anatomy: { root: '.void-prose' }, props: { size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: '0.875× / 1× / 1.125× of --void-sys-prose-size.' } },
  states: ['default'], a11y: { notes: ['Links inside prose without a class get prose link styling; keep heading levels sequential.'] },
  do: ['Render CMS/Markdown HTML directly inside Prose.'], dont: ["Don't put app UI in Prose; void-* components inside it keep their own styles."],
  intent: {
    purpose: 'Style long-form HTML you do not control (Markdown, CMS output) for reading.',
    useWhen: ['Articles, docs, help content', 'Rendered Markdown'],
    avoidWhen: [{ when: 'App UI built from components', use: 'Stack' }],
    alternatives: ['Text', 'Heading'],
  },
  examples: ['prose/Article'],
});
