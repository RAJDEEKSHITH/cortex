import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Attempt, AttemptCreateInput, AttemptPatchInput } from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"

// Attempts are read as part of ProblemDetail (and stats/recent); these only write.

/** `toastErrors: false` when the caller shows errors inline (log attempt dialog). */
export function useCreateAttempt(problemId: number, { toastErrors = true } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AttemptCreateInput) =>
      api.post<Attempt>(`/problems/${problemId}/attempts`, input),
    onSuccess: () => invalidateAfter(queryClient, "attempt"),
    meta: toastErrors ? { errorTitle: "Couldn't log attempt" } : { errorToast: false },
  })
}

/** `toastErrors: false` when the caller shows errors inline (edit attempt dialog). */
export function useUpdateAttempt({ toastErrors = true } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: AttemptPatchInput }) =>
      api.patch<Attempt>(`/attempts/${id}`, patch),
    onSuccess: () => invalidateAfter(queryClient, "attempt"),
    meta: toastErrors ? { errorTitle: "Couldn't update attempt" } : { errorToast: false },
  })
}

export function useDeleteAttempt() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/attempts/${id}`),
    onSuccess: () => invalidateAfter(queryClient, "attempt"),
    meta: { errorTitle: "Couldn't delete attempt" },
  })
}
