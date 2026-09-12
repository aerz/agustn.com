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

export const setTheme = (theme: Theme) => {
  applyTheme(theme);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Keep the theme applied even when it cannot be persisted.
  }
};
