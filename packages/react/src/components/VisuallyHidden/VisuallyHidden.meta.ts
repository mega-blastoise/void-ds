import { defineMeta } from '../../lib/meta';
export const VisuallyHiddenMeta = defineMeta({ name: 'VisuallyHidden', tier: 'T1', status: 'stable', radix: 'VisuallyHidden', css: '@void-ds/css/components/visually-hidden.css',
  description: 'Content for screen readers only (hidden titles, extra context for icon buttons).',
  anatomy: { root: '.void-visually-hidden' }, props: {}, states: ['default'],
  a11y: { notes: ['Prefer aria-label for single controls; use VisuallyHidden for longer text or a hidden DialogTitle.'] },
  do: ['Hide a DialogTitle visually rather than omitting it.'], dont: ["Don't hide focusable content."] });
