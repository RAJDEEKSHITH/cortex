// Small UI preferences in localStorage (theme lives in use-theme.ts). Never store app data here.

export const PREF_KEYS = {
  sidebarOpen: "cortex-sidebar-open",
} as const

export function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : raw === "true"
  } catch {
    return fallback
  }
}

export function writePref(key: string, value: string | boolean) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Storage unavailable — the preference just won't persist.
  }
}
