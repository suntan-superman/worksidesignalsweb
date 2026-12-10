import { useTheme } from '../hooks/useTheme';

export function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className={`theme-toggle${compact ? ' theme-toggle-compact' : ''}`}
      onClick={toggleTheme} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        {theme === 'dark' ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.8 13.3A8.8 8.8 0 0 1 10.7 3.2a9 9 0 1 0 10.1 10.1Z"/>}
      </svg>
      {!compact && <span>{next === 'dark' ? 'Dark mode' : 'Light mode'}</span>}
    </button>
  );
}
