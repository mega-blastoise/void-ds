import '@void-ds/elements';

document.querySelector<HTMLFormElement>('#sign-in')?.addEventListener('submit', (e) => {
  e.preventDefault();
  document.querySelector<HTMLElement>('#sign-in-error')!.hidden = false;
});
