import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { BoardSummaryCard } from "@/features/stats/breakdown/board-summary-card"
import { DifficultyCard } from "@/features/stats/breakdown/difficulty-card"
import { MistakesCard } from "@/features/stats/breakdown/mistakes-card"
import { PatternsCard } from "@/features/stats/breakdown/patterns-card"
import { PlatformsCard } from "@/features/stats/breakdown/platforms-card"
import { RecentActivityCard } from "@/features/stats/breakdown/recent-activity-card"
import { WeakPatternsCard } from "@/features/stats/breakdown/weak-patterns-card"
import { DashboardHeader } from "@/features/stats/dashboard/dashboard-header"
import { StatCards } from "@/features/stats/dashboard/stat-cards"
import { useDashboardFilters } from "@/features/stats/dashboard/use-dashboard-filters"
import { HeatmapCard } from "@/features/stats/heatmap/heatmap-card"
import {
  useBreakdown,
  useStatsSummary,
  useTopMistakes,
  useWeakPatterns,
} from "@/features/stats/hooks/use-stats"

export function DashboardPage() {
  useShortcutScope("dashboard")
  const { window, setWindow, source, setSource } = useDashboardFilters()
  const filters = { window, source }
  const summary = useStatsSummary(filters)
  const breakdown = useBreakdown(filters)
  const mistakes = useTopMistakes(filters)
  const weakPatterns = useWeakPatterns()

  return (
    <>
      <DashboardHeader
        window={window}
        onWindowChange={setWindow}
        source={source}
        onSourceChange={setSource}
      />
      <div className="space-y-4">
        <StatCards window={window} source={source} />
        <HeatmapCard />
        <div className="grid gap-4 lg:grid-cols-2">
          <PatternsCard query={breakdown} />
          <DifficultyCard query={breakdown} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <MistakesCard query={mistakes} />
          <WeakPatternsCard query={weakPatterns} />
          <PlatformsCard
            query={breakdown}
            window={window}
            className="md:col-span-2 xl:col-span-1"
          />
        </div>
        <div className="grid items-start gap-4 xl:grid-cols-3">
          <BoardSummaryCard query={summary} />
          <RecentActivityCard className="xl:col-span-2" />
        </div>
      </div>
    </>
  )
}
