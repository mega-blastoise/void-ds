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
  intent: {
    purpose: 'Group related content and actions about one subject on a raised surface.',
    useWhen: ['A summary of one object (project, post, plan)', 'Dashboard tiles', 'Clickable previews linking to detail'],
    avoidWhen: [{ when: 'Separating sections of one form', use: 'form-validation' }, { when: 'A message about the page state', use: 'Alert' }],
    alternatives: ['Alert'],
  },
  composition: {
    slots: { header: { accepts: ['CardHeader'] }, title: { accepts: ['CardTitle'] }, body: { accepts: ['CardBody'] }, media: { accepts: ['CardMedia'] }, footer: { accepts: ['CardFooter'] } },
    commonWith: ['Button', 'Badge', 'Eyebrow'],
  },
  examples: ['card/Slots', 'card/Variants', 'card/Interactive'],
  antiPatterns: [{ id: 'nested-interactive', description: 'Buttons inside an interactive (whole-card link) Card create nested interactive elements.' }],
});
