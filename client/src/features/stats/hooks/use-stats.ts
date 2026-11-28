import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type {
  Breakdown,
  HeatmapResponse,
  MistakeStat,
  RecentAttempt,
  StatsQueryInput,
  StatsSummary,
  WeakPattern,
} from "@cortex/shared"
import { api } from "@/lib/api"
import { qk, type HeatmapFilters } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

export function useStatsSummary(query: StatsQueryInput) {
  return useQuery({
    queryKey: qk.stats.summary(query),
    queryFn: () => api.get<StatsSummary>(`/stats/summary${toQueryString(query)}`),
    // Switching window/source keeps the old numbers on screen instead of flashing skeletons.
    placeholderData: keepPreviousData,
  })
}

export function useHeatmap(query: HeatmapFilters = {}) {
  return useQuery({
    queryKey: qk.stats.heatmap(query),
    queryFn: () => api.get<HeatmapResponse>(`/stats/heatmap${toQueryString(query)}`),
    placeholderData: keepPreviousData,
  })
}

export function useBreakdown(query: StatsQueryInput) {
  return useQuery({
    queryKey: qk.stats.breakdown(query),
    queryFn: () => api.get<Breakdown>(`/stats/breakdown${toQueryString(query)}`),
    placeholderData: keepPreviousData,
  })
}

export function useTopMistakes(query: StatsQueryInput) {
  return useQuery({
    queryKey: qk.stats.mistakes(query),
    queryFn: () => api.get<MistakeStat[]>(`/stats/mistakes${toQueryString(query)}`),
    placeholderData: keepPreviousData,
  })
}

export function useWeakPatterns() {
  return useQuery({
    queryKey: qk.stats.weakPatterns(),
    queryFn: () => api.get<WeakPattern[]>("/stats/weak-patterns"),
  })
}

export function useRecentAttempts(limit = 10) {
  return useQuery({
    queryKey: qk.stats.recent(limit),
    queryFn: () => api.get<RecentAttempt[]>(`/stats/recent${toQueryString({ limit })}`),
  })
}
