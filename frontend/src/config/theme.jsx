export const preferences = ['light', 'dark', 'system']
export const storageKey = 'edumanage.theme'
export const darkQuery = '(prefers-color-scheme: dark)'

export function normalizePreference(value) {
  return preferences.includes(value) ? value : 'system'
}

export function resolveTheme(preference, systemDark) {
  const value = normalizePreference(preference)
  return value === 'system' ? (systemDark ? 'dark' : 'light') : value
}

export function readTheme() {
  try {
    return normalizePreference(window.localStorage.getItem(storageKey))
  } catch {
    return 'system'
  }
}

export function persistTheme(value) {
  try {
    window.localStorage.setItem(storageKey, normalizePreference(value))
  } catch {
    // Private browsing may allow the in-memory preference only.
  }
}
