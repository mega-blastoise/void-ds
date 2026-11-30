// Blocking pre-paint snippet (SPEC §5.6, fixes FOUC). Inline it in <head> before
// any stylesheet. It restores the persisted brand/mode so the first paint is
// already themed. Persist with:
//   localStorage.setItem('void-ds-theme', JSON.stringify({ brand: 'neon', mode: 'dark' }))
// mode "system" (or absent) leaves color-scheme to the OS.
(function () {
  try {
    var d = document.documentElement;
    var s = JSON.parse(localStorage.getItem('void-ds-theme') || '{}');
    if (s.brand) d.setAttribute('data-void-brand', s.brand);
    if (s.mode === 'light' || s.mode === 'dark') d.setAttribute('data-void-mode', s.mode);
  } catch (e) {}
})();
