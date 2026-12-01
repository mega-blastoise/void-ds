import { defineMeta } from '../../lib/meta';
const base = { tier: 'T1', status: 'stable', css: '@void-ds/css/components/layout.css', a11y: { notes: ['Layout primitives add no semantics; use asChild to render a <section>, <ul> or <nav>.'] }, states: ['default'] } as const;
export const StackMeta = defineMeta({ ...base, name: 'Stack', element: 'void-stack', description: 'Flex column (or row) with a token gap.', anatomy: { root: '.void-stack' },
  props: { direction: { type: "'column' | 'row'", values: ['column', 'row'], default: 'column', attribute: 'data-direction', description: 'Row wraps and centres items.' }, gap: { type: '1 | 2 | 3 | 4 | 6 | 8', values: ['1', '2', '3', '4', '6', '8'], default: '4', attribute: 'data-gap', description: 'Space step.' } },
  do: ['Use Stack for vertical rhythm instead of margins.'], dont: ["Don't nest Stacks just to add one gap; adjust gap."],
  intent: {
    purpose: 'Space a row or column of elements on the space scale.',
    useWhen: ['Any vertical or horizontal run of elements'],
    avoidWhen: [{ when: 'A two-dimensional layout', use: 'Grid' }],
    alternatives: ['Grid'],
  },
  examples: ['layout/StackAndGrid'],
  antiPatterns: [{ id: 'raw-gap', description: 'A div with inline flex and pixel gap.', rule: 'NO_RAW_SPACING' }],
});
export const GridMeta = defineMeta({ ...base, name: 'Grid', element: 'void-grid', description: 'CSS grid with a token gap and N or auto-fill columns.', anatomy: { root: '.void-grid' },
  props: { cols: { type: "number | 'auto'", default: '3', attribute: 'data-cols / --void-grid-cols', description: "Column count, or 'auto' (min --void-grid-min)." }, gap: { type: '1 | 2 | 3 | 4 | 6 | 8', default: '4', attribute: 'data-gap', description: 'Space step.' } },
  do: ["Use cols='auto' for card galleries."], dont: [],
  intent: {
    purpose: 'Lay out items in equal columns that wrap.',
    useWhen: ['Card grids, dashboards, swatches'],
    avoidWhen: [{ when: 'A single row or column', use: 'Stack' }],
    alternatives: ['Stack'],
  },
  examples: ['layout/StackAndGrid'],
  antiPatterns: [{ id: 'raw-grid', description: 'Inline grid-template-columns with pixel gaps.', rule: 'NO_RAW_SPACING' }],
});
export const ContainerMeta = defineMeta({ ...base, name: 'Container', element: 'void-container', description: 'Centred page column with a gutter.', anatomy: { root: '.void-container' },
  props: { size: { type: "'sm' | 'md' | 'lg' | 'full'", values: ['sm', 'md', 'lg', 'full'], default: 'md', attribute: 'data-size', description: '42 / 72 / 88rem / none.' } },
  do: ["Use size='sm' for reading columns."], dont: [],
  intent: {
    purpose: 'Centre page content at a readable maximum width with consistent gutters.',
    useWhen: ['Page and section wrappers'],
    alternatives: ['Prose'],
  },
  examples: ['layout/Separators'],
});
export const SeparatorMeta = defineMeta({ ...base, name: 'Separator', radix: 'Separator', element: 'void-separator', description: 'Hairline divider, horizontal or vertical; SeparatorLabel adds centred text.', anatomy: { root: '.void-separator', label: '.void-separator-label' },
  props: { variant: { type: "'default' | 'strong'", values: ['default', 'strong'], default: 'default', attribute: 'data-variant', description: 'Strong uses hairline-strong.' }, orientation: { type: "'horizontal' | 'vertical'", default: 'horizontal', attribute: 'data-orientation', description: 'Radix orientation.' } },
  do: ['Prefer spacing over separators where possible.'], dont: [],
  intent: {
    purpose: 'Divide groups of content with a hairline, optionally labelled.',
    useWhen: ['Between groups in menus, cards and forms', '\'or continue with\' dividers'],
    avoidWhen: [{ when: 'Spacing alone is enough', use: 'Stack' }],
    alternatives: ['Stack'],
  },
  examples: ['layout/Separators'],
});
