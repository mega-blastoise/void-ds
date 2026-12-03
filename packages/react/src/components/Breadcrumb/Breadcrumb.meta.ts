import { defineMeta } from '../../lib/meta';
export const BreadcrumbMeta = defineMeta({ name: 'Breadcrumb', tier: 'T4', status: 'stable', element: 'void-breadcrumb', css: '@void-ds/css/components/breadcrumb.css',
  description: 'Location trail. CSS-drawn chevron or slash separators, truncating items, collapsible middle, contained bar variant.',
  anatomy: { root: '.void-breadcrumb', item: '.void-breadcrumb__item', link: '.void-breadcrumb__link', page: '.void-breadcrumb__page', ellipsis: '.void-breadcrumb__ellipsis' },
  props: { separator: { type: "'chevron' | 'slash'", values: ['chevron', 'slash'], default: 'chevron', attribute: 'data-separator', description: 'Separator glyph.' }, size: { type: "'sm' | 'md'", values: ['sm', 'md'], default: 'md', attribute: 'data-size', description: 'Text size.' }, variant: { type: "'default' | 'contained'", values: ['default', 'contained'], default: 'default', attribute: 'data-variant', description: 'Contained = raised bar.' } },
  states: ['default', 'hover', 'focus', 'current', 'collapsed', 'truncated'],
  a11y: { notes: ['nav[aria-label="Breadcrumb"] > ol; the last item has aria-current="page".', 'Separators are CSS, not text.'] },
  do: ['Collapse the middle of deep trails with BreadcrumbEllipsis + DropdownMenu.'], dont: ["Don't make the current page a link."],
  intent: {
    purpose: 'Show where the current page sits in a hierarchy and let people move up it.',
    useWhen: ['Pages three or more levels deep', 'Docs and admin consoles'],
    avoidWhen: [{ when: 'Switching between sibling sections', use: 'Nav' }, { when: 'Steps in a linear flow', use: 'Progress' }],
    alternatives: ['Nav'],
  },
  composition: {
    slots: { item: { accepts: ['BreadcrumbItem'], required: true }, link: { accepts: ['BreadcrumbLink'] }, page: { accepts: ['BreadcrumbPage'], required: true } },
  },
  content: {
    label: 'Use the destination page titles; the last item is the current page and is not a link.',
  },
  examples: ['breadcrumb/Trails'],
  antiPatterns: [{ id: 'current-as-link', description: 'Making the current page a link.' }],
});
