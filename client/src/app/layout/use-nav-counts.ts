import { useStatsSummary } from "@/features/stats/hooks/use-stats"
import { useTodos } from "@/features/todos/hooks/use-todos"

/** A sidebar badge: the number plus what it counts, shown as text so it explains itself. */
export interface NavCount {
  value: number
  text: string
}

const navCount = (value: number | undefined, unit: string): NavCount | undefined =>
  value === undefined ? undefined : { value, text: `${value} ${unit}` }

/** Sidebar badges (IMPLEMENTATION.md §9.2), keyed by nav path. Missing while loading. */
export function useNavCounts(): Partial<Record<string, NavCount>> {
  const summary = useStatsSummary({})
  const todos = useTodos("active")
  return {
    "/revision": navCount(summary.data?.boardCounts.to_revise, "to revise"),
    "/contests": navCount(summary.data?.upsolvePending, "to upsolve"),
    "/todos": navCount(todos.data?.length, "to do"),
  }
}
