import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query"
import {
  PROBLEM_PAGE_SIZE,
  type CheckUrlResponse,
  type ProblemDetail,
  type ProblemListResponse,
  type TagCount,
} from "@cortex/shared"
import { api } from "@/lib/api"
import { qk, type ProblemListFilters } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

/** Paged problem list ("Load more" = `fetchNextPage`). Keeps the old rows while filters change. */
export function useProblemList(filters: ProblemListFilters) {
  return useInfiniteQuery({
    queryKey: qk.problems.list(filters),
    queryFn: ({ pageParam }) =>
      api.get<ProblemListResponse>(
        `/problems${toQueryString({ ...filters, limit: PROBLEM_PAGE_SIZE, offset: pageParam })}`
      ),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, page) => n + page.items.length, 0)
      return loaded < last.total ? loaded : undefined
    },
    placeholderData: keepPreviousData,
  })
}

/** Pass `enabled: false` for an id that can't exist (e.g. a malformed route param). */
export function useProblem(id: number, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: qk.problems.detail(id),
    queryFn: () => api.get<ProblemDetail>(`/problems/${id}`),
    enabled,
  })
}

/** Duplicate check for quick add; pass "" to skip. */
export function useCheckUrl(url: string) {
  const trimmed = url.trim()
  return useQuery({
    queryKey: qk.problems.checkUrl(trimmed),
    queryFn: () =>
      api.get<CheckUrlResponse>(`/problems/check-url${toQueryString({ url: trimmed })}`),
    enabled: trimmed !== "",
  })
}

export function useTags() {
  return useQuery({
    queryKey: qk.tags,
    queryFn: () => api.get<TagCount[]>("/tags"),
  })
}
