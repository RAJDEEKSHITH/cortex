import type {
  BoardQuery,
  ContestListQuery,
  HeatmapQuery,
  ProblemListQuery,
  RatingHistoryQuery,
  StatsQueryInput,
  TodoStatus,
} from "@cortex/shared"

/** Problem list filters as the client holds them (paging is handled by the infinite query). */
export type ProblemListFilters = Partial<Omit<ProblemListQuery, "limit" | "offset">>
export type BoardFilters = Partial<BoardQuery>
export type HeatmapFilters = Partial<HeatmapQuery>

// Every TanStack Query key comes from here so invalidation stays predictable.
// Each resource has an `all` prefix; invalidating it covers every list/detail below it.
export const qk = {
  health: ["health"] as const,
  backups: ["backups"] as const,

  problems: {
    all: ["problems"] as const,
    lists: () => ["problems", "list"] as const,
    list: (filters: ProblemListFilters) => ["problems", "list", filters] as const,
    details: () => ["problems", "detail"] as const,
    detail: (id: number) => ["problems", "detail", id] as const,
    checkUrl: (url: string) => ["problems", "check-url", url] as const,
  },

  tags: ["tags"] as const,

  revision: {
    all: ["revision"] as const,
    boards: () => ["revision", "board"] as const,
    board: (filters: BoardFilters) => ["revision", "board", filters] as const,
  },

  contests: {
    all: ["contests"] as const,
    list: (query: ContestListQuery) => ["contests", "list", query] as const,
    detail: (id: number) => ["contests", "detail", id] as const,
    upsolve: () => ["contests", "upsolve"] as const,
    ratingHistory: (query: RatingHistoryQuery) => ["contests", "rating-history", query] as const,
  },

  todos: {
    all: ["todos"] as const,
    list: (status: TodoStatus) => ["todos", status] as const,
  },

  stats: {
    all: ["stats"] as const,
    summary: (query: StatsQueryInput) => ["stats", "summary", query] as const,
    heatmap: (query: HeatmapFilters) => ["stats", "heatmap", query] as const,
    breakdown: (query: StatsQueryInput) => ["stats", "breakdown", query] as const,
    mistakes: (query: StatsQueryInput) => ["stats", "mistakes", query] as const,
    weakPatterns: () => ["stats", "weak-patterns"] as const,
    recent: (limit: number) => ["stats", "recent", limit] as const,
  },

  search: {
    all: ["search"] as const,
    query: (q: string) => ["search", q] as const,
  },
}
