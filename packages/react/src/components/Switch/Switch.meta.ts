import { defineMeta } from '../../lib/meta';
export const SwitchMeta = defineMeta({ name: 'Switch', tier: 'T2', status: 'stable', radix: 'Switch', element: 'void-switch', css: '@void-ds/css/components/switch.css',
  description: 'Immediate on/off setting. White thumb, alpha track, accent when on.',
  anatomy: { root: '.void-switch', thumb: '.void-switch__thumb' },
  props: { size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: '16 / 20 / 24px tall.' }, checked: { type: 'boolean', attribute: 'data-state', description: 'Controlled state.' } },
  states: ['off', 'hover', 'on', 'focus', 'disabled'],
  a11y: { keyboard: { 'Space / Enter': 'toggle' }, notes: ['role="switch"; label it with Choice or Field.'] },
  do: ['Apply the change immediately.'], dont: ["Don't use inside a form that needs a submit; use Checkbox."] });
