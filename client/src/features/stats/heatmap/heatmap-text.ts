import { format } from "date-fns"
import { parseDateStr, type HeatmapDay, type HeatmapLevel, type HeatmapMode } from "@cortex/shared"

export const HEAT_FILL: Record<HeatmapLevel, string> = {
  0: "fill-heat-0",
  1: "fill-heat-1",
  2: "fill-heat-2",
  3: "fill-heat-3",
  4: "fill-heat-4",
}

export function countText(count: number, mode: HeatmapMode): string {
  if (mode === "solves") return count === 1 ? "1 solve" : `${count.toLocaleString()} solves`
  return count === 1 ? "1 activity" : `${count.toLocaleString()} activities`
}

/** "4 activities on Thursday, Nov 27, 2026" / "No solves on …". */
export function dayLabel(day: HeatmapDay, mode: HeatmapMode): string {
  const date = format(parseDateStr(day.date), "EEEE, MMM d, yyyy")
  const count =
    day.count === 0 ? countText(0, mode).replace(/^0/, "No") : countText(day.count, mode)
  return `${count} on ${date}`
}
