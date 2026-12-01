import { defineMeta } from '../../lib/meta';
export const ScrollAreaMeta = defineMeta({ name: 'ScrollArea', tier: 'T4', status: 'stable', radix: 'ScrollArea', element: 'void-scroll-area', css: '@void-ds/css/components/scroll-area.css',
  description: 'Scrollable region with quiet overlay scrollbars; native scrolling and keyboard behaviour.',
  anatomy: { root: '.void-scroll-area', viewport: '.void-scroll-area__viewport', scrollbar: '.void-scroll-area__scrollbar', thumb: '.void-scroll-area__thumb' },
  props: {}, states: ['default', 'scrollbar-hover'], a11y: { notes: ['Scrolls natively (wheel, touch, keyboard when focused content).', 'Give the region an accessible name if it is a landmark.'] },
  do: ['Give the root a fixed height.'], dont: ["Don't nest scroll areas."],
  intent: {
    purpose: 'Scroll a fixed-height region with themed, always-legible scrollbars.',
    useWhen: ['Long lists in panels, menus and popovers'],
    avoidWhen: [{ when: 'The whole page', use: 'Container' }],
  },
  examples: ['scrollarea/List'],
});
