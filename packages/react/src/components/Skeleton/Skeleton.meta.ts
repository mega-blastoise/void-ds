import { defineMeta } from '../../lib/meta';
export const SkeletonMeta = defineMeta({
  name: 'Skeleton', tier: 'T4', status: 'stable', css: '@void-ds/css/components/skeleton.css',
  description: 'A placeholder shaped like content that is loading: text lines, a block or a circle, or the real content hidden until it loads.',
  anatomy: { root: '.void-skeleton', text: '.void-skeleton-text' },
  props: {
    shape: { type: "'text' | 'rect' | 'circle'", values: ['text', 'rect', 'circle'], default: 'text', attribute: 'data-shape', description: 'text is one line of the current font.' },
    width: { type: 'string', attribute: '--void-skeleton-width', description: 'CSS length.' },
    height: { type: 'string', attribute: '--void-skeleton-height', description: 'CSS length (rect).' },
    loading: { type: 'boolean', default: 'true', attribute: 'data-wrap', description: 'With children: show the skeleton in their shape until false.' },
    lines: { type: 'number', default: '3', description: 'SkeletonText: number of lines.' },
  },
  states: ['text', 'rect', 'circle', 'wrapping', 'loaded'],
  a11y: { notes: ['Skeletons are aria-hidden. Put aria-busy="true" on the loading region and say what is loading (a visually hidden label, or the region\'s heading).', 'The pulse stops under prefers-reduced-motion.'] },
  do: ['Match the skeleton to the real layout so nothing jumps when content arrives.', 'Use it for regions that load in under a few seconds.'],
  dont: ["Don't use it for actions in progress (use Button loading).", "Don't show it for tasks with a known end (use Progress)."],
  intent: {
    purpose: 'Show the shape of content while it loads, so the page feels ready and does not jump.',
    useWhen: ['Lists, cards and tables waiting for data', 'Profile headers, avatars and media'],
    avoidWhen: [{ when: 'A button is submitting', use: 'Button' }, { when: 'A task with a known end (upload, import)', use: 'Progress' }, { when: 'A small inline wait', use: 'Spinner' }],
    alternatives: ['Spinner', 'Progress'],
  },
  composition: { commonWith: ['Card', 'Table', 'Avatar'] },
  examples: ['skeleton/Shapes', 'skeleton/Wrapping'],
});
