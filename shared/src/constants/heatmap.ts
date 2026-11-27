export const HEATMAP_MODES = ["all", "solves"] as const
export type HeatmapMode = (typeof HEATMAP_MODES)[number]

export const HEATMAP_MODE_LABELS: Record<HeatmapMode, string> = {
  all: "All activity",
  solves: "Solves",
}

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4

/** Minimum count for each level (index = level): 0 → 0; 1 → 1; 2–3 → 2; 4–5 → 3; 6+ → 4. */
export const HEATMAP_LEVELS = [0, 1, 2, 4, 6] as const

export function heatmapLevel(count: number): HeatmapLevel {
  if (count >= 6) return 4
  if (count >= 4) return 3
  if (count >= 2) return 2
  if (count >= 1) return 1
  return 0
}
