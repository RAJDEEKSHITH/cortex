import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { boardQuerySchema } from "@cortex/shared"
import type { BoardFilters } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

const SHAPE = boardQuerySchema.shape
const FILTER_KEYS = ["platform", "pattern"] as const satisfies readonly (keyof BoardFilters)[]

/** URL → board filters, each key validated by the shared schema (invalid values dropped). */
export function parseBoardFilters(params: URLSearchParams): BoardFilters {
  const out: BoardFilters = {}
  const platform = SHAPE.platform.safeParse(params.get("platform") ?? undefined)
  if (platform.success && platform.data) out.platform = platform.data
  const pattern = SHAPE.pattern.safeParse(params.get("pattern") ?? undefined)
  if (pattern.success && pattern.data) out.pattern = pattern.data
  return out
}

/** The session queue follows the board filters; `start` puts one problem first (context menu). */
export function sessionUrl(filters: BoardFilters, startId?: number): string {
  return `/revision/session${toQueryString({ ...filters, start: startId })}`
}

/** Board filters (platform, pattern category) live in the URL like the problems list's. */
export function useBoardFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseBoardFilters(params), [params])

  const setFilters = useCallback(
    (patch: BoardFilters) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(patch)) {
          if (Array.isArray(value) && value.length > 0) next.set(key, value.join(","))
          else next.delete(key)
        }
        return next
      })
    },
    [setParams]
  )

  const clearFilters = useCallback(() => setParams(new URLSearchParams()), [setParams])
  const hasFilters = FILTER_KEYS.some((k) => filters[k] !== undefined)

  return { filters, setFilters, clearFilters, hasFilters }
}
