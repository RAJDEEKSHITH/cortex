import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type { SearchResult } from "@cortex/shared"
import { api } from "@/lib/api"
import { qk } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

export const PALETTE_RESULT_LIMIT = 8

/** Full-text problem search for the palette. Pass the already-debounced, trimmed query. */
export function useSearch(q: string) {
  return useQuery({
    queryKey: qk.search.query(q),
    queryFn: () =>
      api.get<SearchResult[]>(`/search${toQueryString({ q, limit: PALETTE_RESULT_LIMIT })}`),
    enabled: q !== "",
    // Keep the previous hits on screen while the next query is in flight (no flicker per keystroke).
    placeholderData: keepPreviousData,
  })
}
