import { defineMeta } from '../../lib/meta';
export const SelectMeta = defineMeta({
  name: 'Select', tier: 'T2', status: 'stable', radix: 'Select', element: 'void-select', css: '@void-ds/css/components/select.css + overlay.css',
  description: 'Choose one option from a list. Input-styled trigger, overlay list with an accent check on the chosen item.',
  anatomy: { trigger: '.void-input.void-select-trigger', content: '.void-select-content', item: '.void-select-item', indicator: '.void-item-indicator', label: '.void-menu__label', separator: '.void-separator' },
  props: { placeholder: { type: 'string', attribute: 'data-placeholder', description: 'Shown until a value is chosen.' }, size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Trigger height.' }, invalid: { type: 'boolean', attribute: 'aria-invalid', description: 'Danger border.' } },
  states: ['placeholder', 'value', 'hover', 'focus', 'open', 'invalid', 'disabled', 'item-highlighted', 'item-checked', 'item-disabled'],
  a11y: { keyboard: { 'Space / Enter / ↓': 'open', '↑ ↓': 'move', 'Type-ahead': 'jump to item', Esc: 'close' }, notes: ['Radix handles listbox semantics, focus and typeahead.'] },
  do: ['Use for 5+ options; use RadioGroup for 2–4.'], dont: ["Don't put actions in a Select; use DropdownMenu.", "Don't use SelectLabel outside a SelectGroup (Radix requires the group)."] });
