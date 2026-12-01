import { defineMeta } from '../../lib/meta';

export const ButtonMeta = defineMeta({
  name: 'Button',
  tier: 'T1',
  status: 'stable',
  description: 'Triggers an action. Solid for the primary action, secondary for everything else; ghost/plain inside dense UI.',
  radix: 'Slot (asChild)',
  element: 'void-button',
  css: '@void-ds/css/components/button.css',
  anatomy: { root: '.void-button', group: '.void-button-group' },
  props: {
    variant: { type: 'ButtonVariant', values: ['solid', 'secondary', 'soft', 'outline', 'ghost', 'plain', 'danger'], default: 'solid', attribute: 'data-variant', description: 'Visual treatment.' },
    tone: { type: 'Tone', values: ['accent', 'neutral', 'info', 'success', 'warning', 'danger'], default: 'accent', attribute: 'data-tone', description: 'Colour palette.' },
    size: { type: 'ButtonSize', values: ['xs', 'sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Control height 28/32/36/40px.' },
    shape: { type: "'pill'", values: ['pill'], attribute: 'data-shape', description: 'Fully rounded.' },
    iconOnly: { type: 'boolean', attribute: 'data-icon-only', description: 'Square icon button; needs aria-label.' },
    loading: { type: 'boolean', attribute: 'data-loading', description: 'Spinner, aria-busy, width kept, clicks blocked.' },
    asChild: { type: 'boolean', description: 'Style the child element (e.g. <a>) as a button.' },
  },
  states: ['default', 'hover', 'focus', 'active', 'disabled', 'loading'],
  a11y: {
    keyboard: { 'Enter / Space': 'activates' },
    notes: ['Renders type="button" unless set, so it never submits forms by accident.', 'Icon-only buttons must have aria-label (IconButton enforces it in types).'],
  },
  do: ['One solid button per view for the primary action.', 'Use secondary for the rest; ghost in toolbars and menus.', 'Use data-tone="danger" (or variant="danger") for destructive actions.'],
  dont: ["Don't override --_void-* private vars; set --void-button-* instead.", "Don't put a solid button inside another coloured surface; use soft."],
  intent: {
    purpose: 'Trigger an action.',
    useWhen: ['Submitting or saving', 'Opening a dialog or menu', 'Any in-page action'],
    avoidWhen: [{ when: 'Navigating to another page in running text', use: 'Link' }, { when: 'Choosing one of a few options that stay visible', use: 'Segmented' }],
    alternatives: ['Link', 'IconButton', 'Segmented'],
  },
  content: {
    label: 'Verb-first, sentence case, name the object when ambiguous: \'Save changes\', \'Delete project\'.',
    examples: [{ good: 'Delete project', bad: 'OK', why: 'The label alone must say what happens.' }, { good: 'Save changes', bad: 'Submit', why: 'Say what is being saved.' }],
  },
  examples: ['button/Variants', 'button/Tones', 'button/Sizes', 'button/WithIcons', 'button/States'],
  antiPatterns: [{ id: 'two-primaries', description: 'Two solid buttons in one view.', rule: 'PRIMARY_ONCE' }, { id: 'raw-button', description: 'A raw <button> styled to look like a Void button.', rule: 'IMPORT_NOT_REIMPLEMENT' }],
});

export const IconButtonMeta = defineMeta({
  ...ButtonMeta,
  name: 'IconButton',
  description: 'A square Button for a single icon. aria-label is required.',
  props: { ...ButtonMeta.props, 'aria-label': { type: 'string', description: 'Accessible name (required).' } },
  intent: {
    purpose: 'Trigger an action with a single, well-known icon where space is tight.',
    useWhen: ['Toolbars', 'Row actions in lists', 'Close and overflow buttons'],
    avoidWhen: [{ when: 'The icon is not universally understood', use: 'Button' }],
    alternatives: ['Button'],
  },
  composition: {
    commonWith: ['Tooltip', 'DropdownMenu'],
  },
  content: {
    label: 'aria-label is the verb + object (\'Delete row\'); pair with a Tooltip showing the same text.',
  },
  examples: ['button/WithIcons'],
  antiPatterns: [{ id: 'no-label', description: 'Icon-only button without aria-label.', rule: 'ICON_BUTTON_LABEL' }],
});
