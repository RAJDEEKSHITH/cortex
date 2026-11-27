import type { InfiniteData } from "@tanstack/react-query"
import type { ProblemDetail, ProblemListItem, ProblemListResponse } from "@cortex/shared"
import { patch, type CachePatch } from "@/lib/optimistic"
import { qk } from "@/lib/query-keys"

export type ProblemListData = InfiniteData<ProblemListResponse, number>

type ProblemFields = Partial<Pick<ProblemListItem, "isStarred" | "revisionStatus">>

/**
 * Optimistic patches that set a few fields of one problem everywhere it is cached
 * (every problem list page + its detail).
 */
export function problemFieldPatches(id: number, fields: ProblemFields): CachePatch[] {
  return [
    patch<ProblemListData>(qk.problems.lists(), (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.items.map((item) => (item.id === id ? { ...item, ...fields } : item)),
      })),
    })),
    patch<ProblemDetail>(qk.problems.detail(id), (detail) => ({ ...detail, ...fields })),
  ]
}
