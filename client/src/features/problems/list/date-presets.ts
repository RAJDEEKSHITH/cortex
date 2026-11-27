import { todayLocal, windowRange, type ProblemDateField, type StatsWindow } from "@cortex/shared"

export const DATE_FIELD_LABELS: Record<ProblemDateField, string> = {
  solved: "Solved",
  activity: "Activity",
  created: "Added",
}

export const DATE_PRESETS: StatsWindow[] = ["today", "7d", "30d", "90d", "1y", "all"]

/** The preset whose range is exactly from/to (relative to today), if any. */
export function matchingPreset(from?: string, to?: string): StatsWindow | null {
  const today = todayLocal()
  return (
    DATE_PRESETS.find((p) => {
      const range = windowRange(p, today)
      return range ? range.from === from && range.to === to : !from && !to
    }) ?? null
  )
}
