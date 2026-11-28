import { addMonths, format, startOfDay, startOfMonth } from "date-fns"
import { parseDateStr, type RatingPoint } from "@cortex/shared"

/** A rating point with its contest date as a timestamp, so the x axis is a true time scale. */
export interface ChartPoint extends RatingPoint {
  t: number
}

export interface Scale {
  domain: [number, number]
  ticks: number[]
}

const DAY_MS = 86_400_000
const MAX_X_TICKS = 6
const Y_STEPS = [50, 100, 200, 250, 500, 1000]
const MAX_Y_INTERVALS = 4

export function toChartPoints(points: RatingPoint[]): ChartPoint[] {
  return points.map((p) => ({ ...p, t: parseDateStr(p.date).getTime() }))
}

function thin(values: number[], max: number): number[] {
  const step = Math.ceil(values.length / max)
  return values.filter((_, i) => i % step === 0)
}

/** Time axis: a little room at both ends (edge dots aren't clipped), ticks on month starts. */
export function timeScale(points: ChartPoint[]): Scale & { format: (t: number) => string } {
  const first = points[0]?.t ?? 0
  const last = points.at(-1)?.t ?? first
  const pad = Math.max((last - first) * 0.04, 3 * DAY_MS)
  const domain: [number, number] = [first - pad, last + pad]

  const months: number[] = []
  for (let d = startOfMonth(domain[0]); d.getTime() <= domain[1]; d = addMonths(d, 1)) {
    if (d.getTime() >= domain[0]) months.push(d.getTime())
  }

  if (months.length >= 2) {
    const crossesYear = new Date(first).getFullYear() !== new Date(last).getFullYear()
    return {
      domain,
      ticks: thin(months, MAX_X_TICKS),
      format: (t) => format(t, crossesYear ? "MMM ''yy" : "MMM"),
    }
  }

  // Short history (within about a month): evenly spaced days between the first and last contest.
  const count = Math.min(MAX_X_TICKS, Math.round((last - first) / DAY_MS) + 1)
  const days =
    count <= 1
      ? [first]
      : Array.from({ length: count }, (_, i) =>
          startOfDay(first + ((last - first) * i) / (count - 1)).getTime()
        )
  return { domain, ticks: [...new Set(days)], format: (t) => format(t, "MMM d") }
}

/** Rating axis: padded around the data, round steps (50 / 100 / 200 …), never below 0. */
export function ratingScale(points: ChartPoint[]): Scale {
  const ratings = points.map((p) => p.rating)
  const lo = Math.min(...ratings)
  const hi = Math.max(...ratings)
  const pad = Math.max(40, (hi - lo) * 0.12)
  const span = hi - lo + 2 * pad
  const step = Y_STEPS.find((s) => span / s <= MAX_Y_INTERVALS) ?? 1000
  const start = Math.max(0, Math.floor((lo - pad) / step) * step)
  const end = Math.ceil((hi + pad) / step) * step
  const ticks: number[] = []
  for (let v = start; v <= end; v += step) ticks.push(v)
  return { domain: [start, end], ticks }
}
