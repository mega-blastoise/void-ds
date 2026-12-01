import { defineMeta } from '../../lib/meta';
const anatomy = { overlay: '.void-dialog-overlay', content: '.void-dialog', header: '.void-dialog__header', icon: '.void-dialog__icon', heading: '.void-dialog__heading', title: '.void-dialog__title', description: '.void-dialog__description', body: '.void-dialog__body', footer: '.void-dialog__footer', close: '.void-dialog__close' };
export const DialogMeta = defineMeta({ name: 'Dialog', tier: 'T3', status: 'stable', radix: 'Dialog', element: 'void-dialog', css: '@void-ds/css/components/dialog.css',
  description: 'Modal surface for a focused task. Blurred scrim, overlay surface, xl shadow; optional tone icon and bar footer.', anatomy,
  props: { size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Max width 24 / 28 / 36rem.' }, closeButton: { type: 'boolean', default: 'true', description: 'Top-right close button.' } },
  states: ['open', 'form', 'with-icon', 'bar-footer'],
  a11y: { keyboard: { Esc: 'close', Tab: 'cycles within (focus trap)' }, notes: ['Always render a DialogTitle (use VisuallyHidden if it must be hidden).', 'Focus returns to the trigger on close.'] },
  do: ['Put the primary action last in DialogFooter.'], dont: ["Don't stack dialogs.", "Don't use Dialog for destructive confirmation; use AlertDialog."],
  intent: {
    purpose: 'Focus the user on a short task without leaving the page.',
    useWhen: ['Short forms (rename, invite)', 'Details that need the user’s full attention'],
    avoidWhen: [{ when: 'Confirming a destructive action', use: 'AlertDialog' }, { when: 'Non-blocking extra controls next to a trigger', use: 'Popover' }, { when: 'Long multi-step flows', use: 'settings-page' }],
    alternatives: ['AlertDialog', 'Popover'],
  },
  composition: {
    requires: ['DialogTitle'],
    slots: { header: { accepts: ['DialogHeader'] }, title: { accepts: ['DialogTitle'], required: true }, body: { accepts: ['DialogBody'] }, footer: { accepts: ['DialogFooter'] } },
  },
  content: {
    label: 'Title names the task (\'Rename project\'); the primary button repeats the verb.',
  },
  examples: ['dialog/Form'],
  antiPatterns: [{ id: 'no-title', description: 'Dialog without DialogTitle.', rule: 'DIALOG_HAS_TITLE' }],
});
export const AlertDialogMeta = defineMeta({ ...DialogMeta, name: 'AlertDialog', radix: 'AlertDialog', element: 'void-alert-dialog',
  description: 'Interrupting confirmation (destructive or irreversible actions). No outside-click dismiss; explicit Cancel and Action.',
  props: { size: DialogMeta.props.size }, states: ['open'],
  a11y: { keyboard: { Esc: 'cancel', Tab: 'cycles within' }, notes: ['Focus starts on Cancel.', 'role="alertdialog".'] },
  do: ['Name the action ("Delete deck"), not "OK".', 'Pair DialogIcon tone="danger" with variant="danger".'], dont: ["Don't use for non-destructive info."],
  intent: {
    purpose: 'Make the user deliberately confirm an action that cannot be undone.',
    useWhen: ['Deleting, revoking, discarding unsaved work'],
    avoidWhen: [{ when: 'A reversible action (offer Undo instead)', use: 'Toast' }, { when: 'A regular form', use: 'Dialog' }],
    alternatives: ['Dialog', 'Toast'],
  },
  composition: {
    requires: ['AlertDialogTitle'],
    commonWith: ['Button'],
  },
  content: {
    label: 'Title asks the question with the object (\'Delete “Northwind”?\'); action button names the action (\'Delete project\').',
    examples: [{ good: 'Delete project', bad: 'Yes', why: '\'Yes\' makes users re-read the question.' }],
  },
  examples: ['dialog/Destructive'],
  antiPatterns: [{ id: 'generic-action', description: 'Confirm button labelled OK/Yes.', rule: 'LABEL_VERB_FIRST' }],
});
