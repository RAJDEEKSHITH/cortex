import type { ReactNode } from "react"
import { ChevronRight } from "lucide-react"
import { Hint } from "@/components/common/hint"
import { cn } from "@/lib/utils"

export interface BarItem {
  key: string
  label: ReactNode
  value: number
  /** Shown on the right instead of the raw value ("42%"). */
  display?: ReactNode
  /** Secondary text after the value ("of 12"). */
  meta?: ReactNode
  /** Tooltip for the row. */
  hint?: ReactNode
  onClick?: () => void
  /** Accessible name for a clickable row. */
  actionLabel?: string
  barClassName?: string
}

interface BarListProps {
  items: BarItem[]
  /** Scale maximum; defaults to the largest value. */
  max?: number
  barClassName?: string
  "aria-label": string
}

/** Label + value over a thin single-hue bar — the dashboard's horizontal bar chart. */
export function BarList({ items, max, barClassName = "bg-primary", ...aria }: BarListProps) {
  const scale = max ?? Math.max(1, ...items.map((i) => i.value))

  return (
    <ul aria-label={aria["aria-label"]} className="-mx-2 space-y-0.5">
      {items.map((item) => {
        const body = (
          <>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
                <span className="font-medium">{item.display ?? item.value}</span>
                {item.meta && <span className="text-xs text-muted-foreground">{item.meta}</span>}
                {item.onClick && (
                  <ChevronRight
                    aria-hidden
                    className="size-3.5 self-center text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100"
                  />
                )}
              </span>
            </span>
            <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className={cn("block h-full rounded-full", item.barClassName ?? barClassName)}
                style={{
                  width: `${Math.max(item.value > 0 ? 2 : 0, (item.value / scale) * 100)}%`,
                }}
              />
            </span>
          </>
        )
        const rowClass =
          "group/bar block w-full rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        const row = item.onClick ? (
          <button
            type="button"
            onClick={item.onClick}
            aria-label={item.actionLabel}
            className={cn(rowClass, "transition-colors duration-150 hover:bg-accent")}
          >
            {body}
          </button>
        ) : (
          <div tabIndex={item.hint ? 0 : undefined} className={rowClass}>
            {body}
          </div>
        )
        return <li key={item.key}>{item.hint ? <Hint content={item.hint}>{row}</Hint> : row}</li>
      })}
    </ul>
  )
}
