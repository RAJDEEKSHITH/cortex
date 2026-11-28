import { useQuery } from "@tanstack/react-query"
import type {
  ContestDetail,
  ContestListItem,
  ContestListQuery,
  RatingHistoryQuery,
  RatingPoint,
  UpsolveItem,
} from "@cortex/shared"
import { api } from "@/lib/api"
import { qk } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

export function useContests(query: ContestListQuery = {}) {
  return useQuery({
    queryKey: qk.contests.list(query),
    queryFn: () => api.get<ContestListItem[]>(`/contests${toQueryString(query)}`),
  })
}

export function useContest(id: number, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: qk.contests.detail(id),
    queryFn: () => api.get<ContestDetail>(`/contests/${id}`),
    enabled,
  })
}

export function useUpsolveQueue() {
  return useQuery({
    queryKey: qk.contests.upsolve(),
    queryFn: () => api.get<UpsolveItem[]>("/contests/upsolve"),
  })
}

export function useRatingHistory(query: RatingHistoryQuery = {}) {
  return useQuery({
    queryKey: qk.contests.ratingHistory(query),
    queryFn: () => api.get<RatingPoint[]>(`/contests/rating-history${toQueryString(query)}`),
  })
}
