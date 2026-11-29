// Small UI preferences in localStorage (the theme key lives in use-theme.ts). Never store app data here.

export const PREF_KEYS = {
  sidebarOpen: "cortex-sidebar-open",
  dashboardWindow: "cortex-dashboard-window",
  recentProblems: "cortex-recent-problems",
} as const

export function readPref(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function readBoolPref(key: string, fallback: boolean): boolean {
  const raw = readPref(key)
  return raw === null ? fallback : raw === "true"
}

export function writePref(key: string, value: string | boolean) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Storage unavailable — the preference just won't persist.
  }
}

// Per-browser-session prefs (sessionStorage): forgotten when the tab closes.

export const SESSION_KEYS = {
  problemTab: "cortex-problem-tab",
} as const

export function readSessionPref(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeSessionPref(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // Storage unavailable — the preference just won't persist.
  }
}
