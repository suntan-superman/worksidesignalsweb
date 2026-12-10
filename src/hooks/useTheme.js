import { useSyncExternalStore } from 'react';

const KEY = 'workside-signals-theme';
const EVENT = 'workside-theme-change';
const valid = value => value === 'light' || value === 'dark';
let preference = null;
try { const saved = localStorage.getItem(KEY); if (valid(saved)) preference = saved; } catch { /* Keep an in-memory preference when storage is unavailable. */ }

const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const snapshot = () => document.documentElement.dataset.theme || preference || systemTheme();
function apply(theme) {
  const changed = document.documentElement.dataset.theme !== theme;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b1520' : '#f5f8fa');
  if (changed) window.dispatchEvent(new Event(EVENT));
}
function subscribe(callback) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onMedia = () => { if (!preference) apply(systemTheme()); };
  const onStorage = event => {
    if (event.key !== KEY && event.key !== null) return;
    preference = valid(event.newValue) ? event.newValue : null;
    apply(preference || systemTheme());
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', onStorage);
  media.addEventListener('change', onMedia);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', onStorage);
    media.removeEventListener('change', onMedia);
  };
}
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => 'light');
  const toggleTheme = () => {
    preference = snapshot() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, preference); } catch { /* The toggle still works for this visit. */ }
    apply(preference);
  };
  return { theme, toggleTheme };
}
