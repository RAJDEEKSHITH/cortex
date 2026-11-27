import type { QueryClient, QueryKey } from "@tanstack/react-query"

export interface CachePatch {
  /** Prefix — every cached query under it is patched. */
  queryKey: QueryKey
  update: (old: unknown) => unknown
}

/** Typed patch for the queries under `queryKey`; `T` is the data type cached under that key. */
export function patch<T>(queryKey: QueryKey, update: (old: T) => T): CachePatch {
  return { queryKey, update: (old) => update(old as T) }
}

export type CacheSnapshot = ReadonlyArray<readonly [QueryKey, unknown]>

/**
 * The optimistic-update pattern (use in `onMutate`): cancel in-flight fetches, snapshot,
 * apply the patches. Return the snapshot as mutation context and hand it to
 * `restoreSnapshot` in `onError`; invalidate in `onSettled`.
 */
export async function applyOptimistic(
  queryClient: QueryClient,
  patches: readonly CachePatch[]
): Promise<CacheSnapshot> {
  await Promise.all(patches.map((p) => queryClient.cancelQueries({ queryKey: p.queryKey })))
  // Snapshot everything before touching anything, so overlapping prefixes restore correctly.
  const snapshot = patches.flatMap((p) => queryClient.getQueriesData({ queryKey: p.queryKey }))
  for (const p of patches) {
    queryClient.setQueriesData({ queryKey: p.queryKey }, (old: unknown) =>
      old === undefined ? old : p.update(old)
    )
  }
  return snapshot
}

export function restoreSnapshot(queryClient: QueryClient, snapshot: CacheSnapshot | undefined) {
  if (!snapshot) return
  for (const [queryKey, data] of snapshot) queryClient.setQueryData(queryKey, data)
}
