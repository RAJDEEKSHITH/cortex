import { lazy, Suspense, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { ChartSpline, Plus } from "lucide-react"
import { PLATFORMS, type PlatformId } from "@cortex/shared"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { RatingDelta } from "@/components/common/rating-delta"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRatingHistory } from "@/features/contests/hooks/use-contests"
import { errorMessage } from "@/lib/api"
import { toChartPoints, type ChartPoint } from "./rating-scale"

// Recharts is only needed here (until the dashboard), so it stays out of the main chunk.
const RatingChart = lazy(() => import("./rating-chart").then((m) => ({ default: m.RatingChart })))

const PARAM = "platform"
const CHART_HEIGHT = "h-60"

interface RatingChartCardProps {
  onNewContest: () => void
}

/** Rating line per platform (tabs in the URL, `?platform=`), with current and peak rating (§9.11). */
export function RatingChartCard({ onNewContest }: RatingChartCardProps) {
  const history = useRatingHistory()
  const [params, setParams] = useSearchParams()

  const series = useMemo(() => {
    const points = toChartPoints(history.data ?? [])
    const byPlatform = PLATFORMS.flatMap((p) => {
      const own = points.filter((point) => point.platform === p.id)
      return own.length > 0 ? [{ platform: p, points: own }] : []
    })
    // Default tab: the platform with the most rated contests; ties go to the most recent one.
    const lastIndex = (id: PlatformId) => points.findLastIndex((point) => point.platform === id)
    const fallback = byPlatform.reduce<(typeof byPlatform)[number] | undefined>(
      (best, s) =>
        !best ||
        s.points.length > best.points.length ||
        (s.points.length === best.points.length &&
          lastIndex(s.platform.id) > lastIndex(best.platform.id))
          ? s
          : best,
      undefined
    )
    return { byPlatform, fallback }
  }, [history.data])

  const requested = params.get(PARAM)
  const active = series.byPlatform.find((s) => s.platform.id === requested) ?? series.fallback

  function selectPlatform(id: PlatformId) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (id === series.fallback?.platform.id) next.delete(PARAM)
        else next.set(PARAM, id)
        return next
      },
      { preventScrollReset: true }
    )
  }

  return (
    <section
      aria-labelledby="rating-title"
      className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="rating-title" className="font-medium">
          Rating
        </h2>
        {series.byPlatform.length > 1 && active ? (
          <Tabs value={active.platform.id} onValueChange={(v) => selectPlatform(v as PlatformId)}>
            <TabsList aria-label="Platform">
              {series.byPlatform.map(({ platform, points }) => (
                <TabsTrigger key={platform.id} value={platform.id} className="gap-1.5 px-2.5">
                  {platform.name}
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {points.length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : (
          active && <span className="text-xs text-muted-foreground">{active.platform.name}</span>
        )}
      </header>

      {history.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-40" />
          <Skeleton className={`${CHART_HEIGHT} w-full`} />
        </div>
      ) : history.isError ? (
        <ErrorState
          title="Couldn't load rating history"
          message={errorMessage(history.error)}
          onRetry={() => void history.refetch()}
          className="py-8"
        />
      ) : !active ? (
        <EmptyState
          icon={ChartSpline}
          title="No rating history yet"
          description="Rated contests with a rating after show up here as your rating curve."
          action={
            <Button variant="outline" size="sm" onClick={onNewContest} className="gap-1.5">
              <Plus /> New contest
            </Button>
          }
          className="py-10"
        />
      ) : (
        <div key={active.platform.id} className="motion-safe:animate-in motion-safe:fade-in-0">
          <RatingSummary points={active.points} />
          <Suspense fallback={<Skeleton className={`${CHART_HEIGHT} w-full`} />}>
            <RatingChart points={active.points} />
          </Suspense>
        </div>
      )}
    </section>
  )
}

function RatingSummary({ points }: { points: ChartPoint[] }) {
  const last = points.at(-1)
  if (!last) return null
  const peak = Math.max(...points.map((p) => p.rating))
  return (
    <div className="mb-4 flex flex-wrap items-end gap-x-6 gap-y-1">
      <div>
        <p className="text-xs text-muted-foreground">Current</p>
        <p className="flex items-baseline gap-2">
          <span className="font-mono text-[28px] leading-tight font-semibold tabular-nums">
            {last.rating}
          </span>
          <RatingDelta delta={last.ratingDelta} className="text-sm" />
        </p>
      </div>
      <div className="pb-1 text-xs text-muted-foreground">
        Peak <span className="font-mono font-medium text-highlight tabular-nums">{peak}</span>
        <span aria-hidden> · </span>
        {points.length} rated {points.length === 1 ? "contest" : "contests"}
      </div>
    </div>
  )
}
