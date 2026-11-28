import { useState } from "react"
import { RATING_MAX, RATING_MIN } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import type { ProblemListFilters } from "@/lib/query-keys"
import { CheckList } from "@/components/common/check-list"
import { DIFFICULTY_OPTIONS } from "./filter-options"
import { FilterPopover } from "@/components/common/filter-popover"

interface DifficultyFilterProps {
  filters: ProblemListFilters
  setFilters: (patch: ProblemListFilters) => void
}

type Range = [number, number]

/** Labels (OR) + a rating range; the full range means "no rating filter". */
export function DifficultyFilter({ filters, setFilters }: DifficultyFilterProps) {
  const committed: Range = [filters.ratingMin ?? RATING_MIN, filters.ratingMax ?? RATING_MAX]
  // Local while dragging so the URL (and the query) only change on release.
  const [dragging, setDragging] = useState<Range | null>(null)
  const range = dragging ?? committed
  const hasRating = filters.ratingMin !== undefined || filters.ratingMax !== undefined
  const count = (filters.difficulty?.length ?? 0) + (hasRating ? 1 : 0)

  function commit([min, max]: Range) {
    setDragging(null)
    setFilters({
      ratingMin: min > RATING_MIN ? min : undefined,
      ratingMax: max < RATING_MAX ? max : undefined,
    })
  }

  return (
    <FilterPopover label="Difficulty" count={count} contentClassName="w-72">
      <p className="px-2 pt-1 text-xs font-medium text-muted-foreground">Label</p>
      <CheckList
        options={DIFFICULTY_OPTIONS}
        value={filters.difficulty ?? []}
        onChange={(difficulty) => setFilters({ difficulty })}
      />
      <div className="mt-1 space-y-3 border-t px-2 pt-3 pb-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Rating</span>
          <span className="font-mono tabular-nums">
            {range[0]} – {range[1]}
            {range[1] === RATING_MAX && "+"}
          </span>
        </div>
        <Slider
          aria-label="Rating range"
          min={RATING_MIN}
          max={RATING_MAX}
          step={100}
          minStepsBetweenValues={1}
          value={range}
          onValueChange={(v) =>
            Array.isArray(v) && setDragging([v[0] ?? RATING_MIN, v[1] ?? RATING_MAX])
          }
          onValueCommitted={(v) =>
            Array.isArray(v) && commit([v[0] ?? RATING_MIN, v[1] ?? RATING_MAX])
          }
        />
        {hasRating && (
          <Button
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => commit([RATING_MIN, RATING_MAX])}
          >
            Any rating
          </Button>
        )}
      </div>
    </FilterPopover>
  )
}
