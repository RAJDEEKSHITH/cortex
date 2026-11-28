import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { Hint } from "@/components/common/hint"
import { cn } from "@/lib/utils"

interface StatDeltaProps {
  current: number | null
  previous: number | null
  /** "vs previous 30 days" — what the delta compares against. */
  comparedTo: string
  /** How the previous value reads in the tooltip ("12", "64%"). */
  formatPrevious?: (value: number) => string
  /** Appended to the delta ("pts" for percentages). */
  unit?: string
}

/** ↑ +3 / ↓ −2 / – 0 against the previous window; nothing when there is no previous window. */
export function StatDelta({
  current,
  previous,
  comparedTo,
  formatPrevious = String,
  unit,
}: StatDeltaProps) {
  if (current === null || previous === null) return null
  const diff = Math.round(current - previous)
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus
  const text = (diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : "0") + (unit ? ` ${unit}` : "")

  return (
    <Hint content={`${comparedTo}: ${formatPrevious(previous)}`}>
      <span
        tabIndex={0}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-sm text-xs font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
          diff > 0 ? "text-easy" : diff < 0 ? "text-hard" : "text-muted-foreground"
        )}
      >
        <Icon aria-hidden className="size-3.5" />
        <span className="sr-only">
          {diff > 0 ? "up" : diff < 0 ? "down" : "unchanged"} {comparedTo},
        </span>
        {text}
      </span>
    </Hint>
  )
}
