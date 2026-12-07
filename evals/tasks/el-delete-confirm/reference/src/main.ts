import '@void-ds/elements';

const dialog = document.querySelector<HTMLDialogElement>('#confirm')!;
document.querySelector('#delete')?.addEventListener('click', () => dialog.showModal());
