import { useCallback } from "react"
import { Star } from "lucide-react"
import { SOURCE_LABELS, SOURCES, type Source } from "@cortex/shared"
import { SegmentedControl } from "@/components/common/segmented-control"
import { Toggle } from "@/components/ui/toggle"
import type { ProblemListFilters } from "@/lib/query-keys"
import { cn } from "@/lib/utils"
import { CheckList } from "@/components/common/check-list"
import { DateFilter } from "./date-filter"
import { DifficultyFilter } from "./difficulty-filter"
import { OUTCOME_OPTIONS, PLATFORM_OPTIONS, REVISION_OPTIONS } from "./filter-options"
import { FilterPopover } from "@/components/common/filter-popover"
import { SearchInput } from "./search-input"
import { SortMenu } from "./sort-menu"
import { TaxonomyFilters } from "./taxonomy-filters"

type SourceChoice = Source | "all"

const SOURCE_OPTIONS = [
  { value: "all" as const, label: "All" },
  ...SOURCES.map((s) => ({ value: s, label: SOURCE_LABELS[s] })),
]

interface ProblemToolbarProps {
  filters: ProblemListFilters
  setFilters: (patch: ProblemListFilters, options?: { replace?: boolean }) => void
}

export function ProblemToolbar({ filters, setFilters }: ProblemToolbarProps) {
  const setQuery = useCallback(
    (q: string) => setFilters({ q: q.trim() || undefined }, { replace: true }),
    [setFilters]
  )

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <SearchInput value={filters.q ?? ""} onChange={setQuery} />
        <SortMenu
          sort={filters.sort ?? "created"}
          order={filters.order ?? "desc"}
          onChange={(sort, order) =>
            setFilters({
              sort: sort === "created" ? undefined : sort,
              order: order === "desc" ? undefined : order,
            })
          }
        />
      </div>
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
        <DifficultyFilter filters={filters} setFilters={setFilters} />
        <TaxonomyFilters filters={filters} setFilters={setFilters} />
        <FilterPopover label="Revision" count={filters.revision?.length}>
          <CheckList
            options={REVISION_OPTIONS}
            value={filters.revision ?? []}
            onChange={(revision) => setFilters({ revision })}
          />
        </FilterPopover>
        <FilterPopover
          label="Source"
          count={filters.source ? 1 : 0}
          contentClassName="w-auto p-1.5"
        >
          <SegmentedControl<SourceChoice>
            aria-label="Source"
            options={SOURCE_OPTIONS}
            value={filters.source ?? "all"}
            onChange={(s) => setFilters({ source: s === "all" || s === null ? undefined : s })}
          />
        </FilterPopover>
        <FilterPopover label="Outcome" count={filters.outcome?.length}>
          <CheckList
            options={OUTCOME_OPTIONS}
            value={filters.outcome ?? []}
            onChange={(outcome) => setFilters({ outcome })}
          />
        </FilterPopover>
        <DateFilter filters={filters} setFilters={setFilters} />
        <Toggle
          size="sm"
          variant="outline"
          aria-label="Starred only"
          pressed={filters.starred === true}
          onPressedChange={(pressed) => setFilters({ starred: pressed || undefined })}
          className={cn(
            "gap-1.5 font-normal text-muted-foreground",
            filters.starred && "border-primary/40 bg-primary/5 text-foreground"
          )}
        >
          <Star className={cn(filters.starred && "fill-medium text-medium")} />
          Starred
        </Toggle>
      </div>
    </div>
  )
}
