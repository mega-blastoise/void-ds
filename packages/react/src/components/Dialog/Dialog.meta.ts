import { defineMeta } from '../../lib/meta';
const anatomy = { overlay: '.void-dialog-overlay', content: '.void-dialog', header: '.void-dialog__header', icon: '.void-dialog__icon', heading: '.void-dialog__heading', title: '.void-dialog__title', description: '.void-dialog__description', body: '.void-dialog__body', footer: '.void-dialog__footer', close: '.void-dialog__close' };
export const DialogMeta = defineMeta({ name: 'Dialog', tier: 'T3', status: 'stable', radix: 'Dialog', element: 'void-dialog', css: '@void-ds/css/components/dialog.css',
  description: 'Modal surface for a focused task. Blurred scrim, overlay surface, xl shadow; optional tone icon and bar footer.', anatomy,
  props: { size: { type: "'sm' | 'md' | 'lg'", values: ['sm', 'md', 'lg'], default: 'md', attribute: 'data-size', description: 'Max width 24 / 28 / 36rem.' }, closeButton: { type: 'boolean', default: 'true', description: 'Top-right close button.' } },
  states: ['open', 'form', 'with-icon', 'bar-footer'],
  a11y: { keyboard: { Esc: 'close', Tab: 'cycles within (focus trap)' }, notes: ['Always render a DialogTitle (use VisuallyHidden if it must be hidden).', 'Focus returns to the trigger on close.'] },
  do: ['Put the primary action last in DialogFooter.'], dont: ["Don't stack dialogs.", "Don't use Dialog for destructive confirmation; use AlertDialog."] });
export const AlertDialogMeta = defineMeta({ ...DialogMeta, name: 'AlertDialog', radix: 'AlertDialog', element: 'void-alert-dialog',
  description: 'Interrupting confirmation (destructive or irreversible actions). No outside-click dismiss; explicit Cancel and Action.',
  props: { size: DialogMeta.props.size }, states: ['open'],
  a11y: { keyboard: { Esc: 'cancel', Tab: 'cycles within' }, notes: ['Focus starts on Cancel.', 'role="alertdialog".'] },
  do: ['Name the action ("Delete deck"), not "OK".', 'Pair DialogIcon tone="danger" with variant="danger".'], dont: ["Don't use for non-destructive info."] });
