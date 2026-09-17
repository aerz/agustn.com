export const DARK_MODE_QUERY = '(prefers-color-scheme: dark)';
export const THEME_STORAGE_KEY = 'theme';
export const SUPPORTED_THEMES = ['light', 'dark'] as const;
export type Theme = (typeof SUPPORTED_THEMES)[number];

export const getSystemTheme = (): Theme =>
  window.matchMedia(DARK_MODE_QUERY).matches ? 'dark' : 'light';

const getStoredTheme = (): Theme | null => {
  let storedValue: string | null;

  try {
    storedValue = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }

  return SUPPORTED_THEMES.find((theme) => theme === storedValue) ?? null;
};

export const getCurrentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

export const applyTheme = (theme: Theme) => {
  const updateTheme = () => {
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
    updateTheme();
    return;
  }

  document.startViewTransition(updateTheme);
};

let cachedOverride: Theme | null | undefined;

const getOverride = (): Theme | null => {
  if (cachedOverride === undefined) cachedOverride = getStoredTheme();

  return cachedOverride;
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
  const matchesSystem = next === getSystemTheme();

  if (matchesSystem) {
    cachedOverride = null;
    clearStoredTheme();
  } else {
    cachedOverride = next;
    storeTheme(next);
  }

  applyTheme(next);

  return next;
};
