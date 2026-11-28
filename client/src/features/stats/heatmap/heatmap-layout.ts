import { format } from "date-fns"
import { parseDateStr, type HeatmapDay } from "@cortex/shared"

// GitHub's contribution graph geometry (§9.13.2).
export const CELL = 11
export const GAP = 3
export const PITCH = CELL + GAP
export const LEFT_GUTTER = 28
export const TOP_GUTTER = 18
/** Mon / Wed / Fri labels on rows 1, 3, 5 (rows run Sun → Sat). */
export const WEEKDAY_LABELS = [
  { row: 1, label: "Mon" },
  { row: 3, label: "Wed" },
  { row: 5, label: "Fri" },
] as const

export interface HeatCell extends HeatmapDay {
  index: number
  col: number
  row: number
}

export interface MonthLabel {
  col: number
  label: string
}

export interface HeatmapLayout {
  cells: HeatCell[]
  weeks: number
  months: MonthLabel[]
  width: number
  height: number
}

/** Places days in week columns (first column = the week of `days[0]`) and labels the months. */
export function layoutHeatmap(days: HeatmapDay[]): HeatmapLayout {
  const first = days[0]
  const offset = first ? parseDateStr(first.date).getDay() : 0
  const cells = days.map((day, index) => ({
    ...day,
    index,
    col: Math.floor((offset + index) / 7),
    row: (offset + index) % 7,
  }))
  const weeks = cells.length === 0 ? 0 : (cells[cells.length - 1]?.col ?? 0) + 1

  // A month is labelled on the first column whose top-most day falls in it (GitHub's rule).
  const months: MonthLabel[] = []
  let lastMonth = ""
  for (const cell of cells) {
    if (cell.row !== 0 && cell.index !== 0) continue
    const month = cell.date.slice(0, 7)
    if (month === lastMonth) continue
    lastMonth = month
    months.push({ col: cell.col, label: format(parseDateStr(cell.date), "MMM") })
  }
  // A partial first column leaves no room for its label before the next one.
  const [a, b] = months
  if (a && b && b.col - a.col < 3) months.shift()

  return {
    cells,
    weeks,
    months,
    width: LEFT_GUTTER + weeks * PITCH - GAP,
    height: TOP_GUTTER + 7 * PITCH - GAP,
  }
}
