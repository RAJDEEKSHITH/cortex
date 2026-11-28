import { useCallback, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  DEFAULT_WINDOW,
  SOURCE_FILTERS,
  WINDOWS,
  type SourceFilter,
  type StatsWindow,
} from "@cortex/shared"
import { PREF_KEYS, readPref, writePref } from "@/lib/ui-prefs"

const SOURCE_PARAM = "source"

function isWindow(value: string | null): value is StatsWindow {
  return WINDOWS.some((w) => w === value)
}

function isSource(value: string | null): value is SourceFilter {
  return SOURCE_FILTERS.some((s) => s === value)
}

/**
 * Dashboard window + source. The window is remembered in localStorage (§9.13); the source lives in
 * the URL (`?source=`, omitted for "all") so reload and back keep it without another stored pref.
 */
export function useDashboardFilters() {
  const [window, setWindowState] = useState<StatsWindow>(() => {
    const stored = readPref(PREF_KEYS.dashboardWindow)
    return isWindow(stored) ? stored : DEFAULT_WINDOW
  })
  const [params, setParams] = useSearchParams()
  const raw = params.get(SOURCE_PARAM)
  const source: SourceFilter = isSource(raw) ? raw : "all"

  const setWindow = useCallback((next: StatsWindow) => {
    setWindowState(next)
    writePref(PREF_KEYS.dashboardWindow, next)
  }, [])

  const setSource = useCallback(
    (next: SourceFilter) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          if (next === "all") updated.delete(SOURCE_PARAM)
          else updated.set(SOURCE_PARAM, next)
          return updated
        },
        { preventScrollReset: true }
      )
    },
    [setParams]
  )

  return { window, setWindow, source, setSource }
}
