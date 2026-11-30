import { defineMeta } from '../../lib/meta';
export const AccordionMeta = defineMeta({ name: 'Accordion', tier: 'T4', status: 'stable', radix: 'Accordion', element: 'void-accordion', css: '@void-ds/css/components/accordion.css',
  description: 'Expandable sections. Line (FAQ list with hairlines) or enclosed (raised items).',
  anatomy: { root: '.void-accordion', item: '.void-accordion__item', trigger: '.void-accordion__trigger', content: '.void-accordion__content' },
  props: { variant: { type: "'line' | 'enclosed'", values: ['line', 'enclosed'], default: 'line', attribute: 'data-variant', description: 'Style.' }, type: { type: "'single' | 'multiple'", description: 'One or many open.' } },
  states: ['open', 'closed', 'hover', 'focus', 'disabled'],
  a11y: { keyboard: { 'Enter / Space': 'toggle', '↑ ↓': 'move between triggers', 'Home / End': 'first / last' }, notes: ['Triggers sit inside h3 headings.'] },
  do: ['Use for FAQs and settings groups.'], dont: ["Don't hide content users need on every visit."] });
