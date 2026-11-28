import type { QueryClient, QueryKey } from "@tanstack/react-query"
import { qk } from "./query-keys"

export type ChangeKind = "problem" | "solution" | "attempt" | "revision" | "contest" | "todo"

// IMPLEMENTATION.md §9.17, kept broad on purpose (localhost is fast, stale views are bugs).
// Contests and todos embed problem data (list rows, link chips), so problem changes reach them too.
// Search indexes title, key insight, notes and solutions, so those changes refresh palette results.
// Search indexes title, key insight, notes and solutions, so those changes refresh palette results.
const AFFECTED: Record<ChangeKind, readonly QueryKey[]> = {
  problem: [
    qk.problems.all,
    qk.revision.all,
    qk.stats.all,
    qk.tags,
    qk.contests.all,
    qk.todos.all,
    qk.search.all,
  ],
  solution: [qk.problems.all, qk.search.all],
  attempt: [qk.problems.all, qk.stats.all, qk.revision.all, qk.contests.all],
  revision: [qk.problems.all, qk.revision.all, qk.stats.all],
  contest: [qk.contests.all, qk.problems.all, qk.stats.all],
  todo: [qk.todos.all],
}

export function invalidateAfter(queryClient: QueryClient, kind: ChangeKind): Promise<void> {
  return Promise.all(
    AFFECTED[kind].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
  ).then(() => undefined)
}
