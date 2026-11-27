export const WINDOWS = ["today", "7d", "30d", "90d", "1y", "all"] as const
export type StatsWindow = (typeof WINDOWS)[number]

export const WINDOW_LABELS: Record<StatsWindow, string> = {
  today: "Today",
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
  "1y": "1 year",
  all: "All time",
}

/** Window length in days, inclusive of today (`7d` = today + previous 6 days). `all` has none. */
export const WINDOW_DAYS: Record<Exclude<StatsWindow, "all">, number> = {
  today: 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "1y": 365,
}

export const DEFAULT_WINDOW: StatsWindow = "30d"
