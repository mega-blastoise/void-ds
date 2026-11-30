import { defineMeta } from '../../lib/meta';
export const BreadcrumbMeta = defineMeta({ name: 'Breadcrumb', tier: 'T4', status: 'stable', element: 'void-breadcrumb', css: '@void-ds/css/components/breadcrumb.css',
  description: 'Location trail. CSS-drawn chevron or slash separators, truncating items, collapsible middle, contained bar variant.',
  anatomy: { root: '.void-breadcrumb', item: '.void-breadcrumb__item', link: '.void-breadcrumb__link', page: '.void-breadcrumb__page', ellipsis: '.void-breadcrumb__ellipsis' },
  props: { separator: { type: "'chevron' | 'slash'", values: ['chevron', 'slash'], default: 'chevron', attribute: 'data-separator', description: 'Separator glyph.' }, size: { type: "'sm' | 'md'", values: ['sm', 'md'], default: 'md', attribute: 'data-size', description: 'Text size.' }, variant: { type: "'default' | 'contained'", values: ['default', 'contained'], default: 'default', attribute: 'data-variant', description: 'Contained = raised bar.' } },
  states: ['default', 'hover', 'focus', 'current', 'collapsed', 'truncated'],
  a11y: { notes: ['nav[aria-label="Breadcrumb"] > ol; the last item has aria-current="page".', 'Separators are CSS, not text.'] },
  do: ['Collapse the middle of deep trails with BreadcrumbEllipsis + DropdownMenu.'], dont: ["Don't make the current page a link."] });
