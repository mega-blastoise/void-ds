import { defineMeta } from '../../lib/meta';
export const InputMeta = defineMeta({
  name: 'Input', tier: 'T2', status: 'stable', element: 'void-input', css: '@void-ds/css/components/input.css',
  description: 'Text input and textarea; InputGroup adds icon/kbd slots and attached addons.',
  anatomy: { root: '.void-input', group: '.void-input-group', slot: '.void-input-group__slot', addon: '.void-input-group__addon' },
  props: { size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: '32 / 36 / 40px.' }, invalid: { type: 'boolean', attribute: 'aria-invalid', description: 'Danger border; soft ring while focused.' } },
  states: ['placeholder', 'value', 'hover', 'focus', 'invalid', 'disabled', 'read-only'],
  a11y: { notes: ['Always pair with a Label (Field wires it).', 'InputSlot is aria-hidden; put meaning in the label or description.'] },
  do: ['Use InputAddon for fixed prefixes the user should not type.'], dont: ["Don't use opacity for disabled; the CSS dims fill and text instead."],
  intent: {
    purpose: 'Collect a short single-line text value.',
    useWhen: ['Names, emails, search queries, URLs'],
    avoidWhen: [{ when: 'Multi-line text', use: 'Field' }, { when: 'Picking from known values', use: 'Select' }],
    alternatives: ['Select'],
  },
  composition: {
    requires: ['Field'],
    commonWith: ['Field', 'InputGroup'],
  },
  examples: ['field/Anatomy', 'field/Groups'],
  antiPatterns: [{ id: 'placeholder-as-label', description: 'Using placeholder instead of a Label.', rule: 'FIELD_WIRING' }],
});
