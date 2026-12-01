import { defineMeta } from '../../lib/meta';
export const PaginationMeta = defineMeta({ name: 'Pagination', tier: 'T4', status: 'stable', element: 'void-pagination', css: '@void-ds/css/components/pagination.css',
  description: 'Page navigation. Card footer (summary + joined ButtonGroup), simple previous/next, underline numbers (blogs), or loose ghost numbers.',
  anatomy: { root: '.void-pagination', summary: '.void-pagination__summary', link: '.void-pagination__link', ellipsis: '.void-pagination__ellipsis' },
  props: { variant: { type: "'default' | 'underline'", values: ['default', 'underline'], default: 'default', attribute: 'data-variant', description: 'Layout.' }, justify: { type: "'start' | 'between'", values: ['start', 'between'], attribute: 'data-justify', description: 'Summary left, controls right.' }, current: { type: 'boolean', attribute: 'aria-current="page"', description: 'Current page.' } },
  states: ['current', 'hover', 'focus', 'disabled-edge'],
  a11y: { notes: ['nav[aria-label="Pagination"]; the current page has aria-current="page".', 'Icon-only previous/next need aria-label.'] },
  do: ['Use getPageRange() for ellipses.'], dont: ["Don't hide the total when it's known."],
  intent: {
    purpose: 'Move through a long, ordered set of results page by page.',
    useWhen: ['Tables and lists over ~25 items', 'Archives'],
    avoidWhen: [{ when: 'A feed people scroll casually', use: 'loading-states' }],
  },
  composition: {
    commonWith: ['ButtonGroup', 'Button'],
  },
  examples: ['pagination/Numbered', 'pagination/Underline'],
});
