import { defineMeta } from '../../lib/meta';
export const AlertMeta = defineMeta({ name: 'Alert', tier: 'T4', status: 'stable', element: 'void-alert', css: '@void-ds/css/components/alert.css',
  description: 'Callout: tone wash, tone icon, medium title, body in the tone\'s deep colour, optional actions.',
  anatomy: { root: '.void-alert', title: '.void-alert__title', body: '.void-alert__body', actions: '.void-alert__actions' },
  props: { tone: { type: 'Tone', values: ['neutral', 'info', 'success', 'warning', 'danger'], attribute: 'data-tone', description: 'Palette and default icon.' }, variant: { type: "'soft' | 'surface' | 'outline' | 'bar'", values: ['soft', 'surface', 'outline', 'bar'], default: 'soft', attribute: 'data-variant', description: 'Treatment.' } },
  states: ['default', 'with-actions', 'no-icon'], a11y: { notes: ['Static by default (no live region). Use role="alert" only for urgent, newly-shown errors.'] },
  do: ['Use soft buttons in the same tone for actions.'], dont: ["Don't rely on colour alone; the title must say what happened."],
  intent: {
    purpose: 'Tell people about a condition on this page that persists until it is resolved or dismissed.',
    useWhen: ['Validation summary above a form', 'Degraded service or maintenance notice', 'Unsaved changes'],
    avoidWhen: [{ when: 'Confirming an action just happened (transient)', use: 'Toast' }, { when: 'Asking the user to confirm a destructive action', use: 'AlertDialog' }],
    alternatives: ['Toast', 'AlertDialog'],
  },
  composition: {
    commonWith: ['Button'],
  },
  content: {
    label: 'Title says what happened in a few words; body says what to do next.',
    examples: [{ good: 'Storage almost full — You have used 92% of your plan.', bad: 'Warning!', why: 'The title should carry the information, not the severity.' }],
  },
  examples: ['alert/Tones', 'alert/Variants'],
  antiPatterns: [{ id: 'alert-as-toast', description: 'Using Alert for transient success messages clutters the page.' }, { id: 'color-status', description: 'Colouring a div instead of setting tone.', rule: 'USE_TONE_NOT_COLOR' }],
});
