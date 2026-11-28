import {
  PROBLEM_DATE_FIELDS,
  todayLocal,
  WINDOW_LABELS,
  windowRange,
  type ProblemDateField,
  type StatsWindow,
} from "@cortex/shared"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Input } from "@/components/ui/input"
import type { ProblemListFilters } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { DATE_FIELD_LABELS, DATE_PRESETS, matchingPreset } from "./date-presets"
import { FilterPopover } from "@/components/common/filter-popover"

const FIELD_OPTIONS: SegmentOption<ProblemDateField>[] = PROBLEM_DATE_FIELDS.map((f) => ({
  value: f,
  label: DATE_FIELD_LABELS[f],
}))

interface DateFilterProps {
  filters: ProblemListFilters
  setFilters: (patch: ProblemListFilters) => void
}

export function DateFilter({ filters, setFilters }: DateFilterProps) {
  const active = filters.from !== undefined || filters.to !== undefined
  const preset = matchingPreset(filters.from, filters.to)
  const today = todayLocal()

  function applyPreset(p: StatsWindow) {
    const range = windowRange(p, today)
    setFilters({ from: range?.from, to: range?.to })
  }

  return (
    <FilterPopover label="Date" count={active ? 1 : 0} contentClassName="w-80 p-2.5">
      <SegmentedControl
        aria-label="Date field"
        options={FIELD_OPTIONS}
        value={filters.dateField ?? "solved"}
        onChange={(f) => f && setFilters({ dateField: f === "solved" ? undefined : f })}
        className="w-full [&>*]:flex-1"
      />
      <div className="grid grid-cols-3 gap-1">
        {DATE_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => applyPreset(p)}
            className={cn(
              "h-7 rounded-md text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              preset === p &&
                active &&
                "bg-primary/10 font-medium text-primary hover:bg-primary/15",
              p === "all" && !active && "bg-muted text-foreground"
            )}
          >
            {WINDOW_LABELS[p]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 border-t pt-2.5">
        <label className="space-y-1 text-xs text-muted-foreground">
          From
          <Input
            type="date"
            value={filters.from ?? ""}
            max={filters.to ?? today}
            onChange={(e) => setFilters({ from: e.target.value || undefined })}
          />
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          To
          <Input
            type="date"
            value={filters.to ?? ""}
            min={filters.from}
            max={today}
            onChange={(e) => setFilters({ to: e.target.value || undefined })}
          />
        </label>
      </div>
    </FilterPopover>
  )
}
