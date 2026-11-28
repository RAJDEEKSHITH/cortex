import { format } from "date-fns"
import { SOURCE_FILTERS, SOURCE_LABELS, type SourceFilter, type StatsWindow } from "@cortex/shared"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { WindowPills } from "./window-pills"

const SOURCE_OPTIONS: SegmentOption<SourceFilter>[] = SOURCE_FILTERS.map((s) => ({
  value: s,
  label: s === "all" ? "All" : SOURCE_LABELS[s],
}))

function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning"
  if (hour >= 12 && hour < 17) return "Good afternoon"
  return "Good evening"
}

interface DashboardHeaderProps {
  window: StatsWindow
  onWindowChange: (value: StatsWindow) => void
  source: SourceFilter
  onSourceChange: (value: SourceFilter) => void
}

/** Greeting + today's date, window pills and the All / Practice / Contest toggle. */
export function DashboardHeader({
  window,
  onWindowChange,
  source,
  onSourceChange,
}: DashboardHeaderProps) {
  const now = new Date()
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <h1 className="truncate text-2xl font-semibold tracking-tight">
          {greeting(now.getHours())}
        </h1>
        <p className="text-muted-foreground">{format(now, "EEEE, MMMM d")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          aria-label="Source"
          options={SOURCE_OPTIONS}
          value={source}
          onChange={(value) => value && onSourceChange(value)}
        />
        <WindowPills value={window} onChange={onWindowChange} />
      </div>
    </header>
  )
}
