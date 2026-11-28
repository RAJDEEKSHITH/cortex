import { X } from "lucide-react"
import { PATTERN_CATEGORIES } from "@cortex/shared"
import { CheckList, type CheckOption } from "@/components/common/check-list"
import { FilterPopover } from "@/components/common/filter-popover"
import { Button } from "@/components/ui/button"
import { PLATFORM_OPTIONS } from "@/features/problems/list/filter-options"
import type { BoardFilters as Filters } from "@/lib/query-keys"

type PatternValue = NonNullable<Filters["pattern"]>[number]

const CATEGORY_OPTIONS: CheckOption<PatternValue>[] = PATTERN_CATEGORIES.map((c) => ({
  value: c.id,
  label: c.name,
  searchText: c.name,
}))

interface BoardFiltersProps {
  filters: Filters
  setFilters: (patch: Filters) => void
  onClear: () => void
  hasFilters: boolean
}

/** Platform + pattern category (§9.9); the session queue follows the same filters. */
export function BoardFilters({ filters, setFilters, onClear, hasFilters }: BoardFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <FilterPopover label="Platform" count={filters.platform?.length}>
        <CheckList
          searchable
          searchPlaceholder="Search platforms"
          options={PLATFORM_OPTIONS}
          value={filters.platform ?? []}
          onChange={(platform) => setFilters({ platform })}
        />
      </FilterPopover>
      <FilterPopover label="Pattern" count={filters.pattern?.length} contentClassName="w-72 p-1.5">
        <CheckList
          searchable
          searchPlaceholder="Search categories"
          options={CATEGORY_OPTIONS}
          value={filters.pattern ?? []}
          onChange={(pattern) => setFilters({ pattern })}
        />
      </FilterPopover>
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground">
          <X /> Clear
        </Button>
      )}
    </div>
  )
}
