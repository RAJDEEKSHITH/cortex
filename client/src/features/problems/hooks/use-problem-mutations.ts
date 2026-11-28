import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { ProblemCreateInput, ProblemDetail, ProblemPatchInput } from "@cortex/shared"
import { forgetRecentProblem } from "@/features/command/recent-problems"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"
import { applyOptimistic, restoreSnapshot } from "@/lib/optimistic"
import { qk } from "@/lib/query-keys"
import { problemFieldPatches } from "../problem-cache"

/** `toastErrors: false` when the caller shows errors inline (quick add). */
export function useCreateProblem({ toastErrors = true }: { toastErrors?: boolean } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProblemCreateInput) => api.post<ProblemDetail>("/problems", input),
    onSuccess: (detail) => {
      queryClient.setQueryData(qk.problems.detail(detail.id), detail)
      return invalidateAfter(queryClient, "problem")
    },
    meta: toastErrors ? { errorTitle: "Couldn't save problem" } : { errorToast: false },
  })
}

/** `toastErrors: false` when the caller shows errors inline (edit metadata dialog). */
export function useUpdateProblem({ toastErrors = true }: { toastErrors?: boolean } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: ProblemPatchInput }) =>
      api.patch<ProblemDetail>(`/problems/${id}`, patch),
    onSuccess: (detail) => {
      queryClient.setQueryData(qk.problems.detail(detail.id), detail)
      return invalidateAfter(queryClient, "problem")
    },
    meta: toastErrors ? { errorTitle: "Couldn't update problem" } : { errorToast: false },
  })
}

export function useDeleteProblem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/problems/${id}`),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: qk.problems.detail(id) })
      forgetRecentProblem(id)
      return invalidateAfter(queryClient, "problem")
    },
    meta: { errorTitle: "Couldn't delete problem" },
  })
}

/** Optimistic star toggle (CLAUDE.md: instant-feel interaction). */
export function useToggleStar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isStarred }: { id: number; isStarred: boolean }) =>
      api.patch<ProblemDetail>(`/problems/${id}`, { isStarred }),
    onMutate: ({ id, isStarred }) =>
      applyOptimistic(queryClient, problemFieldPatches(id, { isStarred })),
    onError: (_error, _vars, snapshot) => restoreSnapshot(queryClient, snapshot),
    onSettled: () => invalidateAfter(queryClient, "problem"),
    meta: { errorTitle: "Couldn't update star" },
  })
}
