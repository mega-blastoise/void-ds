import { defineMeta } from '../../lib/meta';
export const ProgressMeta = defineMeta({ name: 'Progress', tier: 'T4', status: 'stable', radix: 'Progress', element: 'void-progress', css: '@void-ds/css/components/progress.css',
  description: 'Determinate or indeterminate progress bar; ProgressField adds a label, value and hint.',
  anatomy: { root: '.void-progress', indicator: '.void-progress__indicator', field: '.void-progress-field', meta: '.void-progress-field__meta', value: '.void-progress-field__value', hint: '.void-progress-field__hint' },
  props: { value: { type: 'number | null', attribute: 'data-state / data-value', description: 'null = indeterminate.' }, tone: { type: 'Tone', attribute: 'data-tone', description: 'Fill colour (accent default).' }, size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: '4 / 8 / 12px.' } },
  states: ['loading', 'complete', 'indeterminate'], a11y: { notes: ['role="progressbar" with aria-valuenow; give it a label (ProgressField does).'] },
  do: ['Use success tone for completed states.'], dont: ["Don't animate determinate bars backwards."],
  intent: {
    purpose: 'Show how far along a task is, or that it is running when the end is unknown.',
    useWhen: ['Uploads, imports, multi-step setup', 'Quota meters'],
    avoidWhen: [{ when: 'A short wait inside a button or small region', use: 'Spinner' }],
    alternatives: ['Spinner'],
  },
  examples: ['progress/Fields'],
});
