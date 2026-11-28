import { format } from "date-fns"
import { parseDateStr } from "@cortex/shared"
import { RatingDelta } from "@/components/common/rating-delta"
import type { ChartPoint } from "./rating-scale"

interface RatingTooltipProps {
  active?: boolean
  point?: ChartPoint
}

/** Contest name, date, rating after with its change, and rank (§9.11). */
export function RatingTooltip({ active, point }: RatingTooltipProps) {
  if (!active || !point) return null
  return (
    <div className="grid max-w-64 min-w-48 gap-2 rounded-lg border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-xl">
      <div className="space-y-0.5">
        <p className="text-[13px] leading-snug font-medium">{point.name}</p>
        <p className="text-muted-foreground">
          {format(parseDateStr(point.date), "EEE, MMM d, yyyy")}
        </p>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-mono text-lg leading-none font-semibold tabular-nums">
          {point.rating}
        </span>
        <RatingDelta delta={point.ratingDelta} />
      </div>
      <div className="flex items-center justify-between gap-4 text-muted-foreground">
        <span>
          Rank{" "}
          <span className="text-foreground tabular-nums">
            {point.rank === null ? "—" : `#${point.rank.toLocaleString()}`}
          </span>
        </span>
        <span className="text-[11px]">Click to open</span>
      </div>
    </div>
  )
}
