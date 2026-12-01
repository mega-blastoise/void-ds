import { defineMeta } from '../../lib/meta';
export const SpinnerMeta = defineMeta({
  name: 'Spinner', tier: 'T1', status: 'stable', element: 'void-spinner',
  description: 'Indeterminate activity indicator. Inherits currentColor.',
  css: '@void-ds/css/components/spinner.css', anatomy: { root: '.void-spinner' },
  props: { size: { type: "'sm' | 'md' | 'lg' | 'xl'", values: ['sm', 'md', 'lg', 'xl'], default: 'md', attribute: 'data-size', description: '0.875rem / 1em / 1.5rem / 2rem.' }, label: { type: 'string', default: 'Loading', description: 'Accessible label (role="status").' } },
  states: ['default'],
  a11y: { notes: ['role="status" with a label, unless aria-hidden (e.g. inside a loading Button, which sets aria-busy).'] },
  do: ['Pair long waits with text ("Syncing set data…").'], dont: ["Don't use for determinate progress; use Progress."],
  intent: {
    purpose: 'Signal that something is loading in a small area.',
    useWhen: ['Inside buttons (via loading)', 'Small regions awaiting data'],
    avoidWhen: [{ when: 'Long tasks with a known end', use: 'Progress' }, { when: 'Whole-page loading', use: 'loading-states' }],
    alternatives: ['Progress'],
  },
  examples: ['progress/Spinners'],
  antiPatterns: [{ id: 'unlabelled-spinner', description: 'A spinner with no label and no visible text.' }],
});
