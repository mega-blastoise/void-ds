import { defineMeta } from '../../lib/meta';
export const LinkMeta = defineMeta({
  name: 'Link', tier: 'T1', status: 'stable', radix: 'Slot (asChild)', element: 'void-link',
  description: 'Inline text link. Accent colour, brand hover colour, underline.',
  css: '@void-ds/css/components/link.css', anatomy: { root: '.void-link' },
  props: { variant: { type: "'default' | 'quiet'", values: ['default', 'quiet'], default: 'default', attribute: 'data-variant', description: 'Quiet inherits text colour.' }, asChild: { type: 'boolean', description: 'Style a router link.' } },
  states: ['default', 'hover', 'focus'],
  a11y: { notes: ['Links navigate; use Button for actions.'] },
  do: ['Use asChild with your router link.'], dont: ["Don't use a Link styled as a button for actions; use Button asChild with an <a> only for navigation."],
  intent: {
    purpose: 'Navigate to another page or resource.',
    useWhen: ['Inline references in text', 'Standalone \'View all\' links'],
    avoidWhen: [{ when: 'Performing an action on this page', use: 'Button' }],
    alternatives: ['Button'],
  },
  content: {
    label: 'Link text describes the destination; never \'click here\'.',
    examples: [{ good: 'Read the theming guide', bad: 'Click here', why: 'Screen-reader users list links out of context.' }],
  },
  examples: ['link/Links'],
});
