import { useStatsSummary } from "@/features/stats/hooks/use-stats"
import { useTodos } from "@/features/todos/hooks/use-todos"

/** Sidebar badges (IMPLEMENTATION.md §9.1), keyed by nav path. Missing while loading. */
export function useNavCounts(): Partial<Record<string, number>> {
  const summary = useStatsSummary({})
  const todos = useTodos("active")
  return {
    "/revision": summary.data?.boardCounts.to_revise,
    "/contests": summary.data?.upsolvePending,
    "/todos": todos.data?.length,
  }
}
