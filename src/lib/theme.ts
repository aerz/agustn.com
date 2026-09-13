export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';
export const THEME_VALUES: readonly Theme[] = ['light', 'dark'];

const isTheme = (value: string | null): value is Theme =>
  value === 'light' || value === 'dark';

export const getSystemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const getStoredTheme = (): Theme | null => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);

    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
};

export const getCurrentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export const applyTheme = (theme: Theme) => {
  const commit = () => {
    const root = document.documentElement;

    root.toggleAttribute('data-theme-switching', true);
    root.dataset.theme = theme;
    void root.offsetHeight;
    root.toggleAttribute('data-theme-switching', false);
  };

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  if (!document.startViewTransition || prefersReducedMotion) {
    commit();
    return;
  }

  document.startViewTransition(commit);
};

let sessionOverride: Theme | null | undefined;

const getOverride = (): Theme | null => {
  if (sessionOverride === undefined) sessionOverride = getStoredTheme();

  return sessionOverride;
};

export const hasThemeOverride = (): boolean => getOverride() !== null;

const storeTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Keep the theme applied even when it cannot be persisted.
  }
};

const clearStoredTheme = () => {
  try {
    localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
};

export const toggleTheme = (): Theme => {
  const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';

  if (next === getSystemTheme()) {
    sessionOverride = null;
    clearStoredTheme();
  } else {
    sessionOverride = next;
    storeTheme(next);
  }

  applyTheme(next);

  return next;
};
