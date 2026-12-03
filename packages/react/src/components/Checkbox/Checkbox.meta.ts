import { defineMeta } from '../../lib/meta';
const css = '@void-ds/css/components/checkbox.css';
export const CheckboxMeta = defineMeta({ name: 'Checkbox', tier: 'T2', status: 'stable', radix: 'Checkbox', element: 'void-checkbox', css,
  description: 'Binary or mixed choice. 16px, accent fill with a darker edge and inset highlight when checked.',
  anatomy: { root: '.void-checkbox', check: '.void-checkbox__check', dash: '.void-checkbox__dash' },
  props: { checked: { type: "boolean | 'indeterminate'", attribute: 'data-state', description: 'Controlled state.' }, invalid: { type: 'boolean', attribute: 'aria-invalid', description: 'Danger border.' } },
  states: ['unchecked', 'hover', 'checked', 'indeterminate', 'focus', 'invalid', 'disabled'],
  a11y: { keyboard: { Space: 'toggle' }, notes: ['Wrap in Choice (a <label>) or give it a Field label.'] },
  do: ['Use indeterminate for "select all" over a partial selection.'], dont: ["Don't use a checkbox for an immediate setting; use Switch."],
  intent: {
    purpose: 'Turn an option on or off as part of a form that is submitted later.',
    useWhen: ['Multiple independent options', 'Agreeing to terms', 'Bulk-select in lists (with indeterminate)'],
    avoidWhen: [{ when: 'The change applies immediately', use: 'Switch' }, { when: 'Exactly one option of several', use: 'RadioGroup' }],
    alternatives: ['Switch', 'RadioGroup'],
  },
  composition: {
    commonWith: ['Choice', 'Fieldset'],
  },
  content: {
    label: 'Label states the option positively (\'Email me about comments\'), not as a negation.',
  },
  examples: ['checkbox/Checkboxes'],
  antiPatterns: [{ id: 'unlabelled', description: 'A checkbox with no ChoiceLabel or aria-label.', rule: 'FIELD_WIRING' }],
});
export const RadioGroupMeta = defineMeta({ name: 'RadioGroup', tier: 'T2', status: 'stable', radix: 'RadioGroup', element: 'void-radio-group', css,
  description: 'One choice from a small set. Radio = accent fill with a white centre dot.',
  anatomy: { root: '.void-radio-group', item: '.void-radio' },
  props: { orientation: { type: "'vertical' | 'horizontal'", default: 'vertical', attribute: 'data-orientation', description: 'Layout and arrow-key axis.' }, value: { type: 'string', description: 'Selected value.' } },
  states: ['unchecked', 'hover', 'checked', 'focus', 'invalid', 'disabled'],
  a11y: { keyboard: { 'Arrow keys': 'move and select', Tab: 'enter/leave the group' }, notes: ['Label the group with FieldsetLegend or aria-label.'] },
  do: ['Use Choice variant="card" when options need descriptions.'], dont: ["Don't use for more than ~5 options; use Select."],
  intent: {
    purpose: 'Choose exactly one of a small set of options that should all stay visible.',
    useWhen: ['2–6 mutually exclusive options', 'Plan or visibility pickers (card variant)'],
    avoidWhen: [{ when: 'More than ~6 options', use: 'Select' }, { when: 'Switching views', use: 'Segmented' }],
    alternatives: ['Select', 'Segmented', 'Checkbox'],
  },
  composition: {
    commonWith: ['Choice', 'Fieldset'],
  },
  examples: ['checkbox/Radios'],
});
export const ChoiceMeta = defineMeta({ name: 'Choice', tier: 'T2', status: 'stable', element: 'void-choice', css,
  description: 'Clickable label pairing a checkbox, radio or switch with a label and description; card variant for selectable cards.',
  anatomy: { root: '.void-choice', text: '.void-choice__text', label: '.void-choice__label', description: '.void-choice__description' },
  props: { variant: { type: "'default' | 'card'", values: ['default', 'card'], default: 'default', attribute: 'data-variant', description: 'Card rings the whole option in accent when checked.' } },
  states: ['default', 'hover', 'checked', 'disabled'], a11y: { notes: ['Renders <label>, so clicking the text toggles the control.'] }, do: [], dont: [],
  intent: {
    purpose: 'Lay out a checkbox, radio or switch with its label and description as one clickable row or card.',
    useWhen: ['Any labelled Checkbox, Radio or Switch'],
    alternatives: ['Field'],
  },
  composition: {
    slots: { control: { accepts: ['Checkbox', 'Radio', 'Switch'], required: true }, label: { accepts: ['ChoiceLabel'], required: true }, description: { accepts: ['ChoiceDescription'] } },
  },
  examples: ['checkbox/Checkboxes', 'switch/WithLabel'],
});
