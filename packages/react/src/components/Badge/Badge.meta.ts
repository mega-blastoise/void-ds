import { defineMeta } from '../../lib/meta';
export const BadgeMeta = defineMeta({
  name: 'Badge', tier: 'T1', status: 'stable', element: 'void-badge',
  description: 'Short status or category label. Sentence case, medium weight.',
  css: '@void-ds/css/components/badge.css', anatomy: { root: '.void-badge' },
  props: {
    variant: { type: 'string', values: ['surface', 'soft', 'solid', 'outline', 'dot'], default: 'surface', attribute: 'data-variant', description: 'Surface = wash + inset ring (Tailwind).' },
    tone: { type: 'Tone', values: ['accent', 'neutral', 'info', 'success', 'warning', 'danger'], default: 'neutral', attribute: 'data-tone', description: 'Colour palette.' },
    size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: '18 / 22 / 26px.' },
    shape: { type: "'pill'", values: ['pill'], attribute: 'data-shape', description: 'Fully rounded.' },
  },
  states: ['default'],
  a11y: { notes: ['Badges are text; if colour carries meaning, the label must too ("Banned", not just red).'] },
  do: ['Use dot badges in dense tables.', 'Keep labels to one or two words.'], dont: ["Don't uppercase badge text.", "Don't make badges interactive; use Button size xs."],
  intent: {
    purpose: 'Label an item with a short status, category or count.',
    useWhen: ['Status next to a title (Draft, Live)', 'Category tags', 'Counts in lists'],
    avoidWhen: [{ when: 'A message that needs a sentence', use: 'Alert' }, { when: 'Something clickable', use: 'Button' }],
    alternatives: ['Alert', 'Button'],
  },
  content: {
    label: 'One or two words, sentence case.',
  },
  examples: ['badge/Variants', 'badge/Tones', 'badge/SizesAndShapes'],
  antiPatterns: [{ id: 'clickable-badge', description: 'Badges are not interactive; wrapping one in onClick hides an action.', rule: 'IMPORT_NOT_REIMPLEMENT' }],
});
