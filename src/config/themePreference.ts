import type { ThemeMode, ThemePreference } from './heroConfig';

export const THEME_STORAGE_KEY = 'arvica-theme-preference';

export function parseThemePreference(value: string | null): ThemePreference | null {
  return value === 'light' || value === 'dark' || value === 'system' ? value : null;
}

// URL overrides support deterministic design previews, but never overwrite a
// visitor's saved preference unless they actually use a theme control.
export function getInitialThemePreference(
  requested: string | null,
  saved: string | null,
  isStatic = false,
): ThemePreference {
  return parseThemePreference(requested) ?? (isStatic ? 'light' : parseThemePreference(saved)) ?? 'light';
}

export function resolveThemeMode(preference: ThemePreference, systemDark: boolean): ThemeMode {
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}

export function readSavedThemePreference(): ThemePreference | null {
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Private mode or blocked storage: selection still works for this visit.
  }
}
