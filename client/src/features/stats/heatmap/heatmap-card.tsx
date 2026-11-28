import { useLayoutEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Flame, Plus } from "lucide-react"
import {
  HEATMAP_MODE_LABELS,
  HEATMAP_MODES,
  todayLocal,
  type HeatmapLevel,
  type HeatmapMode,
} from "@cortex/shared"
import { ErrorState } from "@/components/common/error-state"
import { SegmentedControl } from "@/components/common/segmented-control"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useOpenQuickAdd } from "@/features/problems/quick-add/quick-add-context"
import { useHeatmap, useStatsSummary } from "@/features/stats/hooks/use-stats"
import { errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Heatmap } from "./heatmap"
import { HEAT_FILL, countText } from "./heatmap-text"
import { YearSelect } from "./year-select"

const MODE_OPTIONS = HEATMAP_MODES.map((m) => ({ value: m, label: HEATMAP_MODE_LABELS[m] }))
const LEVELS: HeatmapLevel[] = [0, 1, 2, 3, 4]
const GRID_HEIGHT = "h-[113px]"

/** Activity heatmap with mode toggle, year selector, totals, streaks and legend (§9.13.2). */
export function HeatmapCard() {
  const [mode, setMode] = useState<HeatmapMode>("all")
  const [year, setYear] = useState<number | null>(null)
  const heatmap = useHeatmap(year === null ? { mode } : { mode, year })
  // Streaks aren't windowed; this is the same query the sidebar badges use (already cached).
  const summary = useStatsSummary({})
  const navigate = useNavigate()
  const openQuickAdd = useOpenQuickAdd()
  const today = todayLocal()

  const scroller = useRef<HTMLDivElement>(null)
  const span = heatmap.data ? `${heatmap.data.from}:${heatmap.data.to}` : null
  // Narrow screens scroll the grid; start at the newest weeks like GitHub does.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el && span) el.scrollLeft = el.scrollWidth
  }, [span])

  const data = heatmap.data
  const spanText = year === null ? "in the last 12 months" : `in ${year}`

  return (
    <section
      aria-labelledby="heatmap-title"
      className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="heatmap-title" className="font-medium">
          Activity
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            aria-label="Heatmap mode"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(value) => value && setMode(value)}
          />
          <YearSelect years={data?.years ?? []} value={year} onChange={setYear} />
        </div>
      </header>

      {heatmap.isPending ? (
        <div className="space-y-3">
          <Skeleton className={cn(GRID_HEIGHT, "w-full max-w-[770px]")} />
          <Skeleton className="h-4 w-64" />
        </div>
      ) : heatmap.isError ? (
        <ErrorState
          title="Couldn't load the heatmap"
          message={errorMessage(heatmap.error)}
          onRetry={() => void heatmap.refetch()}
          className="py-8"
        />
      ) : (
        <>
          <div
            ref={scroller}
            className={cn(
              "-mx-1 overflow-x-auto px-1 pt-1 pb-2 transition-opacity duration-150",
              heatmap.isPlaceholderData && "opacity-60"
            )}
          >
            <Heatmap
              days={data?.days ?? []}
              mode={mode}
              today={today}
              onSelectDay={(date) =>
                void navigate(`/problems?dateField=activity&from=${date}&to=${date}`)
              }
            />
          </div>

          <footer className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 tabular-nums">
              {data && data.total > 0 ? (
                <span>
                  <span className="font-medium text-foreground">{countText(data.total, mode)}</span>{" "}
                  {spanText}
                </span>
              ) : (
                <span className="inline-flex items-center gap-3">
                  No {mode === "all" ? "activity" : "solves"} {spanText}
                  {year === null && (
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => openQuickAdd()}
                      className="gap-1"
                    >
                      <Plus /> Log a problem
                    </Button>
                  )}
                </span>
              )}
              {summary.data && (
                <>
                  <span className="inline-flex items-center gap-1">
                    <Flame
                      aria-hidden
                      className={cn("size-3.5", summary.data.currentStreak > 0 && "text-highlight")}
                    />
                    Current streak{" "}
                    <span className="font-medium text-foreground">
                      {summary.data.currentStreak}d
                    </span>
                  </span>
                  <span>
                    Longest{" "}
                    <span className="font-medium text-foreground">
                      {summary.data.longestStreak}d
                    </span>
                  </span>
                </>
              )}
            </div>
            <div aria-hidden className="flex items-center gap-1">
              Less
              <svg width={5 * 14 - 3} height={11} className="mx-1">
                {LEVELS.map((level) => (
                  <rect
                    key={level}
                    x={level * 14 + 0.5}
                    y={0.5}
                    width={10}
                    height={10}
                    rx={2}
                    className={cn(HEAT_FILL[level], "stroke-foreground/[0.06]")}
                  />
                ))}
              </svg>
              More
            </div>
          </footer>
        </>
      )}
    </section>
  )
}
