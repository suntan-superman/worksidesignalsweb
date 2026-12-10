// Apply the saved preference before styles and React load, avoiding a light flash.
(() => {
  let preference;
  try { preference = localStorage.getItem('workside-signals-theme'); } catch { /* Storage may be disabled. */ }
  const theme = preference === 'light' || preference === 'dark'
    ? preference
    : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
