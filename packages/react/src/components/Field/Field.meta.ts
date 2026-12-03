import { defineMeta } from '../../lib/meta';
export const FieldMeta = defineMeta({
  name: 'Field', tier: 'T2', status: 'stable', radix: 'Label', element: 'void-field', css: '@void-ds/css/components/field.css',
  description: 'Wires a label, description, hint and error to one control (ids, aria-describedby, aria-invalid, required, disabled).',
  anatomy: { root: '.void-field', label: '.void-label', row: '.void-field__row', corner: '.void-field__corner', description: '.void-field__description', hint: '.void-field__hint', error: '.void-field__error', fieldset: '.void-fieldset', legend: '.void-fieldset__legend' },
  props: { invalid: { type: 'boolean', attribute: 'data-invalid / aria-invalid on the control', description: 'Shows FieldError and marks the control invalid.' }, required: { type: 'boolean', description: 'Marks the label and control required.' }, disabled: { type: 'boolean', description: 'Disables the control and dims the label.' }, controlId: { type: 'string', description: 'Use your own control id.' } },
  states: ['default', 'invalid', 'disabled', 'required'],
  a11y: { notes: ['Description and hint are linked with aria-describedby; the error joins it only while invalid.', 'FieldError uses aria-live="polite".', 'Group related checkboxes/radios in Fieldset + FieldsetLegend.'] },
  do: ['Put the description between label and control; it is read before typing.'], dont: ["Don't rely on placeholder text as a label."],
  intent: {
    purpose: 'Wire a label, description, hint and error to one form control automatically.',
    useWhen: ['Every text input, textarea and select in a form'],
    avoidWhen: [{ when: 'A checkbox, radio or switch with inline label', use: 'Choice' }],
    alternatives: ['Choice'],
  },
  composition: {
    slots: { label: { accepts: ['Label'], required: true }, control: { accepts: ['Input', 'Textarea', 'Select', 'InputGroup'], required: true }, description: { accepts: ['FieldDescription'] }, hint: { accepts: ['FieldHint'] }, error: { accepts: ['FieldError'] } },
    commonWith: ['Input', 'Textarea', 'Select'],
  },
  content: {
    label: 'Label is a noun phrase; hints explain format; errors say how to fix.',
    examples: [{ good: 'Use lowercase letters, numbers and dashes.', bad: 'Invalid slug', why: 'Errors say how to fix.' }],
  },
  examples: ['field/Anatomy'],
  antiPatterns: [{ id: 'hand-wired', description: 'A <label htmlFor> wired by hand next to a bare Input.', rule: 'FIELD_WIRING' }],
});
