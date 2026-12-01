import { defineMeta } from '../../lib/meta';
export const AccordionMeta = defineMeta({ name: 'Accordion', tier: 'T4', status: 'stable', radix: 'Accordion', element: 'void-accordion', css: '@void-ds/css/components/accordion.css',
  description: 'Expandable sections. Line (FAQ list with hairlines) or enclosed (raised items).',
  anatomy: { root: '.void-accordion', item: '.void-accordion__item', trigger: '.void-accordion__trigger', content: '.void-accordion__content' },
  props: { variant: { type: "'line' | 'enclosed'", values: ['line', 'enclosed'], default: 'line', attribute: 'data-variant', description: 'Style.' }, type: { type: "'single' | 'multiple'", description: 'One or many open.' } },
  states: ['open', 'closed', 'hover', 'focus', 'disabled'],
  a11y: { keyboard: { 'Enter / Space': 'toggle', '↑ ↓': 'move between triggers', 'Home / End': 'first / last' }, notes: ['Triggers sit inside h3 headings.'] },
  do: ['Use for FAQs and settings groups.'], dont: ["Don't hide content users need on every visit."],
  intent: {
    purpose: 'Let people expand only the sections they need in a long list of related content.',
    useWhen: ['FAQs', 'Settings groups that are rarely all needed at once', 'Progressive disclosure in a side panel'],
    avoidWhen: [{ when: 'Switching between peer views of the same object', use: 'Tabs' }, { when: 'Content everyone needs on every visit', use: 'Card' }],
    alternatives: ['Tabs', 'Card'],
  },
  composition: {
    slots: { item: { accepts: ['AccordionItem'], required: true }, trigger: { accepts: ['AccordionTrigger'], required: true }, content: { accepts: ['AccordionContent'], required: true } },
  },
  content: {
    label: 'Phrase triggers as the question or topic, sentence case, no trailing punctuation except \'?\'.',
  },
  examples: ['accordion/Faq', 'accordion/Enclosed'],
  antiPatterns: [{ id: 'nested-accordions', description: 'Accordions nested inside accordion content hide content two levels deep.' }],
});
