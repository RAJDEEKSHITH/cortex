import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { ContestCreateInput, ContestDetail, ContestPatchInput } from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"
import { qk } from "@/lib/query-keys"

export function useCreateContest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ContestCreateInput) => api.post<ContestDetail>("/contests", input),
    onSuccess: (detail) => {
      queryClient.setQueryData(qk.contests.detail(detail.id), detail)
      return invalidateAfter(queryClient, "contest")
    },
    meta: { errorTitle: "Couldn't create contest" },
  })
}

export function useUpdateContest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: ContestPatchInput }) =>
      api.patch<ContestDetail>(`/contests/${id}`, patch),
    onSuccess: (detail) => {
      queryClient.setQueryData(qk.contests.detail(detail.id), detail)
      return invalidateAfter(queryClient, "contest")
    },
    meta: { errorTitle: "Couldn't update contest" },
  })
}

export function useDeleteContest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/contests/${id}`),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: qk.contests.detail(id) })
      return invalidateAfter(queryClient, "contest")
    },
    meta: { errorTitle: "Couldn't delete contest" },
  })
}
