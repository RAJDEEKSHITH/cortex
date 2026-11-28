import type { UseQueryResult } from "@tanstack/react-query"
import { Globe } from "lucide-react"
import { PLATFORM_BY_ID, type Breakdown, type PlatformId, type StatsWindow } from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { DashCard } from "@/features/stats/dashboard/dash-card"
import { cn } from "@/lib/utils"

// Fixed per platform (never by rank), so a platform keeps its color whatever the window shows.
// Only four validated series colors exist; every other platform shares the neutral "Other" slice.
const SERIES: Partial<Record<PlatformId, string>> = {
  leetcode: "bg-series-1",
  codeforces: "bg-series-2",
  codechef: "bg-series-3",
  atcoder: "bg-series-4",
}
const OTHER_COLOR = "bg-muted-foreground/45"

const WINDOW_PHRASE: Record<StatsWindow, string> = {
  today: "today",
  "7d": "in the last 7 days",
  "30d": "in the last 30 days",
  "90d": "in the last 90 days",
  "1y": "in the last year",
  all: "all time",
}

interface Slice {
  key: string
  label: string
  count: number
  color: string
}

function toSlices(rows: Breakdown["byPlatform"]): Slice[] {
  const slices: Slice[] = []
  const others = rows.filter((r) => r.count > 0 && !SERIES[r.platform])
  for (const row of rows) {
    const color = SERIES[row.platform]
    if (color && row.count > 0) {
      slices.push({
        key: row.platform,
        label: PLATFORM_BY_ID[row.platform].name,
        count: row.count,
        color,
      })
    }
  }
  if (others.length > 0) {
    slices.push({
      key: "other",
      label: others.map((r) => PLATFORM_BY_ID[r.platform].name).join(", "),
      count: others.reduce((sum, r) => sum + r.count, 0),
      color: OTHER_COLOR,
    })
  }
  return slices
}

const percent = (count: number, total: number) => `${Math.round((count / total) * 100)}%`
const plural = (n: number) => `${n} problem${n === 1 ? "" : "s"}`

/** Where the problems first-solved in the window came from: one split bar + a legend with shares. */
export function PlatformsCard({
  query,
  window,
  className,
}: {
  query: UseQueryResult<Breakdown>
  window: StatsWindow
  className?: string
}) {
  return (
    <DashCard
      title="Platforms"
      query={query}
      isEmpty={(data) => data.byPlatform.every((p) => p.count === 0)}
      empty={{ icon: Globe, title: "No solved problems in this window" }}
      skeletonRows={3}
      className={className}
    >
      {(data) => {
        const slices = toSlices(data.byPlatform)
        const total = slices.reduce((sum, s) => sum + s.count, 0)
        return (
          <div>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{plural(total)}</span>{" "}
              solved {WINDOW_PHRASE[window]}
            </p>
            {/* The legend below carries the same numbers as text, so the bar is decorative for AT. */}
            <div aria-hidden className="mt-2.5 flex h-2.5 gap-0.5">
              {slices.map((s) => (
                <Hint
                  key={s.key}
                  content={`${s.label} · ${plural(s.count)} · ${percent(s.count, total)}`}
                >
                  <span
                    className={cn(
                      "h-full min-w-1 first:rounded-l-full last:rounded-r-full",
                      s.color
                    )}
                    style={{ flexGrow: s.count, flexBasis: 0 }}
                  />
                </Hint>
              ))}
            </div>
            <ul aria-label="Problems by platform" className="mt-3 space-y-1.5">
              {slices.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-sm">
                  <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", s.color)} />
                  <span className="min-w-0 flex-1 truncate" title={s.label}>
                    {s.key === "other" && slices.length > 1 ? `Other (${s.label})` : s.label}
                  </span>
                  <span className="font-medium tabular-nums">{s.count}</span>
                  <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
                    {percent(s.count, total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )
      }}
    </DashCard>
  )
}
