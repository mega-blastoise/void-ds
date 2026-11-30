import { defineMeta } from '../../lib/meta';
export const AlertMeta = defineMeta({ name: 'Alert', tier: 'T4', status: 'stable', element: 'void-alert', css: '@void-ds/css/components/alert.css',
  description: 'Callout: tone wash, tone icon, medium title, body in the tone\'s deep colour, optional actions.',
  anatomy: { root: '.void-alert', title: '.void-alert__title', body: '.void-alert__body', actions: '.void-alert__actions' },
  props: { tone: { type: 'Tone', values: ['neutral', 'info', 'success', 'warning', 'danger'], attribute: 'data-tone', description: 'Palette and default icon.' }, variant: { type: "'soft' | 'surface' | 'outline' | 'bar'", values: ['soft', 'surface', 'outline', 'bar'], default: 'soft', attribute: 'data-variant', description: 'Treatment.' } },
  states: ['default', 'with-actions', 'no-icon'], a11y: { notes: ['Static by default (no live region). Use role="alert" only for urgent, newly-shown errors.'] },
  do: ['Use soft buttons in the same tone for actions.'], dont: ["Don't rely on colour alone; the title must say what happened."] });
