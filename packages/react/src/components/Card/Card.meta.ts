import { defineMeta } from '../../lib/meta';
export const CardMeta = defineMeta({
  name: 'Card', tier: 'T1', status: 'stable', element: 'void-card',
  description: 'Groups related content on a raised surface. Optional media, header, body and footer slots.',
  css: '@void-ds/css/components/card.css',
  anatomy: { root: '.void-card', media: '.void-card__media', header: '.void-card__header', title: '.void-card__title', description: '.void-card__description', body: '.void-card__body', footer: '.void-card__footer' },
  props: {
    variant: { type: 'string', values: ['default', 'outline', 'subtle', 'elevated'], default: 'default', attribute: 'data-variant', description: 'Default is raised.' },
    size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Padding 16 / 20 / 24px.' },
    interactive: { type: 'boolean', attribute: 'data-interactive', description: 'Hover shadow + brand lift; needs focusability.' },
  },
  states: ['default', 'hover', 'focus'],
  a11y: { notes: ['Interactive cards must be focusable: use asChild with <a>/<button>, or tabIndex={0} with a click handler and Enter support.'] },
  do: ['Put actions in CardFooter, primary last.'], dont: ["Don't nest interactive controls inside an interactive card."],
});
