import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import {
  isTheme,
  ThemeContext,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type Theme,
} from "./use-theme"
import { readPref, writePref } from "./ui-prefs"

const DARK_QUERY = "(prefers-color-scheme: dark)"

function readStoredTheme(): Theme {
  const stored = readPref(THEME_STORAGE_KEY)
  return isTheme(stored) ? stored : "system"
}

function subscribeToSystem(onChange: () => void) {
  const mql = window.matchMedia(DARK_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

const getSystemDark = () => window.matchMedia(DARK_QUERY).matches

function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement
  if (root.classList.contains("dark") === (resolved === "dark")) return
  // Without this, every element with transition-colors would animate the swap.
  root.classList.add("theme-switching")
  root.classList.toggle("dark", resolved === "dark")
  root.style.colorScheme = resolved
  void getComputedStyle(root).color
  window.setTimeout(() => root.classList.remove("theme-switching"), 0)
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme)
  const systemDark = useSyncExternalStore(subscribeToSystem, getSystemDark)
  const resolvedTheme: ResolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme

  useLayoutEffect(() => applyTheme(resolvedTheme), [resolvedTheme])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    writePref(THEME_STORAGE_KEY, next)
  }, [])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
