import { defineMeta } from '../../lib/meta';
export const UnstyledButtonMeta = defineMeta({
  name: 'UnstyledButton', tier: 'T1', status: 'stable', css: '@void-ds/css/components/unstyled-button.css',
  description: 'A button with no visual style of its own, for custom triggers (an avatar that opens a menu). Keeps focus ring, pointer, disabled state and type="button".',
  anatomy: { root: '.void-unstyled-button' },
  props: {
    shape: { type: "'default' | 'circle'", values: ['default', 'circle'], default: 'default', attribute: 'data-shape', description: 'circle rounds the focus ring (avatar triggers).' },
    block: { type: 'boolean', attribute: 'data-block', description: 'Full width.' },
  },
  states: ['default', 'focus', 'disabled'],
  a11y: { notes: ['Give it an accessible name: visible text, or aria-label when it only holds an avatar or image.', 'It is a real <button>: Enter and Space work, and it is in the tab order.'] },
  do: ['Use it as the asChild child of a trigger (DropdownMenuTrigger, PopoverTrigger) when the trigger is an avatar or a custom block.'],
  dont: ["Don't use it for ordinary actions: those are Button or IconButton.", "Don't put another interactive element inside it."],
  intent: {
    purpose: 'Make a custom-looking element (avatar, row, thumbnail) into an accessible button without re-implementing button behaviour.',
    useWhen: ['An avatar that opens the account menu', 'A thumbnail or tile that opens a preview'],
    avoidWhen: [{ when: 'A labelled action or command', use: 'Button' }, { when: 'An icon-only action', use: 'IconButton' }, { when: 'Navigation to another page', use: 'Link' }],
    alternatives: ['Button', 'IconButton'],
  },
  composition: { commonWith: ['Avatar', 'DropdownMenuTrigger', 'PopoverTrigger'] },
  examples: ['unstyledbutton/AvatarTrigger'],
  antiPatterns: [{ id: 'raw-button-trigger', description: 'A raw <button style={{ all: "unset" }}> trigger drops the focus ring and defaults to type="submit" inside forms.', rule: 'IMPORT_NOT_REIMPLEMENT' }],
});
