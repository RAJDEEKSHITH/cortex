import { FilterX, ListChecks, Plus } from "lucide-react"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { PageHeader } from "@/components/common/page-header"
import { SkeletonList } from "@/components/common/skeleton-list"
import { Button } from "@/components/ui/button"
import { useProblemList } from "@/features/problems/hooks/use-problems"
import { FilterChips } from "@/features/problems/list/filter-chips"
import { ProblemList } from "@/features/problems/list/problem-list"
import { ProblemToolbar } from "@/features/problems/list/problem-toolbar"
import { useProblemFilters } from "@/features/problems/list/use-problem-filters"
import { useOpenQuickAdd } from "@/features/problems/quick-add/quick-add-context"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

export function ProblemsPage() {
  useShortcutScope("problems-list")
  const openQuickAdd = useOpenQuickAdd()
  const { filters, setFilters, clearFilters, hasFilters } = useProblemFilters()
  const list = useProblemList(filters)
  const items = list.data?.pages.flatMap((page) => page.items) ?? []
  const total = list.data?.pages[0]?.total ?? 0
  // The unfiltered list is the same cached query the page uses without filters — no extra request then.
  const all = useProblemList({})
  const allTotal = all.data?.pages[0]?.total

  const newProblem = (
    <Button onClick={() => openQuickAdd()} className="gap-2">
      <Plus />
      New problem
      <ShortcutKbd id="global.new-problem" tone="inverse" />
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Problems"
        description={
          <ProblemCount
            total={list.data ? total : undefined}
            allTotal={allTotal}
            filtered={hasFilters}
          />
        }
      />

      <div className="mb-4 space-y-3">
        <ProblemToolbar filters={filters} setFilters={setFilters} />
        <FilterChips filters={filters} setFilters={setFilters} onClear={clearFilters} />
      </div>

      {list.isPending ? (
        <SkeletonList />
      ) : list.isError ? (
        <ErrorState
          title="Couldn't load problems"
          message={errorMessage(list.error)}
          onRetry={() => void list.refetch()}
        />
      ) : items.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={FilterX}
            title="No problems match these filters"
            description="Loosen a filter or clear them all."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ListChecks}
            title="Log your first problem"
            description={
              <>
                Press <ShortcutKbd id="global.new-problem" /> anywhere to add one in seconds.
              </>
            }
            action={newProblem}
          />
        )
      ) : (
        // Dim stale rows while new filters load (placeholder data), instead of flashing a skeleton.
        <div
          className={cn("transition-opacity duration-150", list.isPlaceholderData && "opacity-60")}
        >
          <ProblemList
            items={items}
            total={total}
            hasMore={list.hasNextPage}
            loadingMore={list.isFetchingNextPage}
            onLoadMore={() => void list.fetchNextPage()}
          />
        </div>
      )}
    </>
  )
}

const problems = (n: number) => `${n} problem${n === 1 ? "" : "s"}`

/** The header line: how many problems, and how far the filters narrowed them. */
function ProblemCount({
  total,
  allTotal,
  filtered,
}: {
  total: number | undefined
  allTotal: number | undefined
  filtered: boolean
}) {
  if (total === undefined) return <>Searchable by title, notes and solutions.</>
  if (filtered && allTotal !== undefined) {
    return (
      <span className="tabular-nums">
        {total} of {problems(allTotal)} match these filters.
      </span>
    )
  }
  return (
    <>
      <span className="tabular-nums">{problems(total)}</span> · searchable by title, notes and
      solutions.
    </>
  )
}
