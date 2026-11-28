import { isPatternCategoryId, isPatternId } from "@cortex/shared"
import type { ProblemListFilters } from "@/lib/query-keys"
import { useTags } from "../hooks/use-problems"
import { PatternPicker } from "../pattern-picker"
import { CheckList } from "@/components/common/check-list"
import { FilterPopover } from "@/components/common/filter-popover"

interface TaxonomyFiltersProps {
  filters: ProblemListFilters
  setFilters: (patch: ProblemListFilters) => void
}

/** Patterns (ids, plus whole categories arriving from links) and tags. */
export function TaxonomyFilters({ filters, setFilters }: TaxonomyFiltersProps) {
  const tags = useTags()
  const selected = filters.pattern ?? []
  const patternIds = selected.filter(isPatternId)
  const categoryIds = selected.filter(isPatternCategoryId)

  return (
    <>
      <FilterPopover label="Patterns" count={selected.length} contentClassName="w-96 p-2">
        <PatternPicker
          value={patternIds}
          onChange={(patterns) => setFilters({ pattern: [...categoryIds, ...patterns] })}
        />
        {categoryIds.length > 0 && (
          <p className="px-1 text-xs text-muted-foreground">
            Plus {categoryIds.length} whole {categoryIds.length === 1 ? "category" : "categories"}{" "}
            (remove from the chips below).
          </p>
        )}
      </FilterPopover>
      <FilterPopover label="Tags" count={filters.tag?.length}>
        <CheckList
          searchable
          searchPlaceholder="Search tags"
          emptyText={tags.isPending ? "Loading…" : "No tags yet"}
          options={(tags.data ?? []).map((t) => ({
            value: t.tag,
            label: `#${t.tag}`,
            aside: t.count,
          }))}
          value={filters.tag ?? []}
          onChange={(tag) => setFilters({ tag })}
        />
      </FilterPopover>
    </>
  )
}
