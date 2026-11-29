import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { problemListQuerySchema } from "@cortex/shared"
import type { ProblemListFilters } from "@/lib/query-keys"

type FilterKey = keyof ProblemListFilters

// Every filter the URL may carry (paging stays out of the URL — "Load more" is session state).
const FILTER_KEYS = [
  "q",
  "platform",
  "difficulty",
  "ratingMin",
  "ratingMax",
  "pattern",
  "tag",
  "revision",
  "source",
  "contestId",
  "outcome",
  "starred",
  "dateField",
  "from",
  "to",
  "sort",
  "order",
] as const satisfies readonly FilterKey[]

/** Keys that narrow the result set (sort/order/dateField alone don't). */
export const NARROWING_KEYS = FILTER_KEYS.filter(
  (k) => k !== "sort" && k !== "order" && k !== "dateField"
)

const SHAPE = problemListQuerySchema.shape

/** URL → filters, each key validated by the shared schema; invalid or blank values are dropped. */
function parseParams(params: URLSearchParams): ProblemListFilters {
  const out: Record<string, unknown> = {}
  for (const key of FILTER_KEYS) {
    const raw = params.get(key)
    if (raw === null || raw === "") continue
    const parsed = SHAPE[key].safeParse(raw)
    if (parsed.success && parsed.data !== undefined) out[key] = parsed.data
  }
  // Safe only while ProblemListFilters is derived from problemListQuerySchema (same keys, same value types).
  return out as ProblemListFilters
}

function toParam(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null
  if (Array.isArray(value)) return value.length > 0 ? value.join(",") : null
  return String(value)
}

/** Filter + sort state of the problems list, stored in the URL (back button and reload keep it). */
export function useProblemFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseParams(params), [params])

  /** Merge a patch; `undefined` / empty clears a key. `replace` for keystroke-level changes. */
  const setFilters = useCallback(
    (patch: ProblemListFilters, { replace = false }: { replace?: boolean } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            const param = toParam(value)
            if (param === null) next.delete(key)
            else next.set(key, param)
          }
          return next
        },
        { replace }
      )
    },
    [setParams]
  )

  const clearFilters = useCallback(() => {
    setParams((prev) => {
      const next = new URLSearchParams()
      // Sorting is a view preference, not a filter — "Clear all" keeps it.
      for (const key of ["sort", "order"]) {
        const value = prev.get(key)
        if (value) next.set(key, value)
      }
      return next
    })
  }, [setParams])

  const hasFilters = NARROWING_KEYS.some((k) => filters[k] !== undefined)

  return { filters, setFilters, clearFilters, hasFilters }
}
