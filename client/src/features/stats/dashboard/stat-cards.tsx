import { format } from "date-fns"
import {
  CalendarCheck2,
  CircleCheckBig,
  Flame,
  History,
  RotateCcw,
  ShieldCheck,
} from "lucide-react"
import {
  parseDateStr,
  WINDOW_DAYS,
  WINDOW_LABELS,
  type DateRange,
  type SourceFilter,
  type StatsSummary,
  type StatsWindow,
} from "@cortex/shared"
import { ErrorState } from "@/components/common/error-state"
import { StatCard } from "@/components/common/stat-card"
import { Skeleton } from "@/components/ui/skeleton"
import { useStatsSummary } from "@/features/stats/hooks/use-stats"
import { errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"
import { HonestyBar } from "./honesty-bar"
import { StatDelta } from "./stat-delta"

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"

function rangeText({ from, to }: DateRange): string {
  const day = (d: string) => format(parseDateStr(d), "MMM d")
  return from === to ? day(from) : `${day(from)} – ${day(to)}`
}

function comparedTo(summary: StatsSummary): string {
  const label =
    summary.window === "today"
      ? "Yesterday"
      : `Previous ${WINDOW_LABELS[summary.window].toLowerCase()}`
  return summary.previousRange ? `${label} (${rangeText(summary.previousRange)})` : label
}

const percent = (ratio: number) => `${Math.round(ratio * 100)}%`
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

interface StatCardsProps {
  window: StatsWindow
  source: SourceFilter
}

/** Solved · Revisions · Re-solves · Active days · Current streak · Honesty (§9.13.1). */
export function StatCards({ window, source }: StatCardsProps) {
  const summary = useStatsSummary({ window, source })

  if (summary.isPending) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Loading stats">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[6.5rem] rounded-xl" />
        ))}
      </div>
    )
  }
  if (summary.isError) {
    return (
      <ErrorState
        title="Couldn't load stats"
        message={errorMessage(summary.error)}
        onRetry={() => void summary.refetch()}
        className="py-8"
      />
    )
  }

  const data = summary.data
  const { current, previous } = data
  const vs = comparedTo(data)
  const stale = summary.isPlaceholderData
  const streak = data.currentStreak

  return (
    <dl className={GRID}>
      <StatCard
        label="Problems solved"
        icon={CircleCheckBig}
        value={current.solved}
        delta={
          <StatDelta current={current.solved} previous={previous?.solved ?? null} comparedTo={vs} />
        }
        sub={
          current.avgSolveMin !== null
            ? `avg ${Math.round(current.avgSolveMin)} min · ${current.newLogged} logged`
            : `${current.newLogged} newly logged`
        }
        stale={stale}
      />
      <StatCard
        label="Revisions"
        icon={History}
        value={current.revisions}
        delta={
          <StatDelta
            current={current.revisions}
            previous={previous?.revisions ?? null}
            comparedTo={vs}
          />
        }
        sub={`${data.boardCounts.to_revise} waiting to revise`}
        stale={stale}
      />
      <StatCard
        label="Re-solves"
        icon={RotateCcw}
        value={
          <>
            {current.resolves.succeeded}
            <span className="text-lg font-normal text-muted-foreground">
              {" "}
              / {current.resolves.total}
            </span>
          </>
        }
        delta={
          <StatDelta
            current={current.resolves.total}
            previous={previous?.resolves.total ?? null}
            comparedTo={vs}
          />
        }
        sub={current.resolves.total === 0 ? "None in this window" : "succeeded / total"}
        stale={stale}
      />
      <StatCard
        label="Active days"
        icon={CalendarCheck2}
        value={current.activeDays}
        delta={
          <StatDelta
            current={current.activeDays}
            previous={previous?.activeDays ?? null}
            comparedTo={vs}
          />
        }
        sub={window === "all" ? "with any activity" : `of ${plural(WINDOW_DAYS[window], "day")}`}
        stale={stale}
      />
      <StatCard
        label="Current streak"
        icon={Flame}
        iconClassName={streak > 0 ? "text-highlight" : undefined}
        value={
          <span className={cn(streak > 0 && "text-highlight")}>
            {streak}
            <span className="text-lg font-normal text-muted-foreground">
              {" "}
              {streak === 1 ? "day" : "days"}
            </span>
          </span>
        }
        sub={`Longest ${plural(data.longestStreak, "day")}`}
        stale={stale}
      />
      <StatCard
        label="Honesty ratio"
        icon={ShieldCheck}
        value={
          current.honesty.ratio === null ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            percent(current.honesty.ratio)
          )
        }
        delta={
          <StatDelta
            current={current.honesty.ratio === null ? null : current.honesty.ratio * 100}
            previous={previous?.honesty.ratio == null ? null : previous.honesty.ratio * 100}
            comparedTo={vs}
            formatPrevious={(v) => `${Math.round(v)}%`}
            unit="pts"
          />
        }
        sub={
          current.honesty.ratio === null ? (
            "No first solves yet"
          ) : (
            <span className="block space-y-1.5">
              <HonestyBar byOutcome={current.honesty.byOutcome} />
              <span className="block">solved alone</span>
            </span>
          )
        }
        stale={stale}
      />
    </dl>
  )
}
