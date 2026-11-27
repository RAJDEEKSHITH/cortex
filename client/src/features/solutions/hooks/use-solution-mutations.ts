import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Solution, SolutionCreateInput, SolutionPatchInput } from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"

// Solutions are read as part of ProblemDetail; these only write.

export function useCreateSolution(problemId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SolutionCreateInput) =>
      api.post<Solution>(`/problems/${problemId}/solutions`, input),
    onSuccess: () => invalidateAfter(queryClient, "solution"),
    meta: { errorTitle: "Couldn't add solution" },
  })
}

export function useUpdateSolution() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: SolutionPatchInput }) =>
      api.patch<Solution>(`/solutions/${id}`, patch),
    onSuccess: () => invalidateAfter(queryClient, "solution"),
    meta: { errorTitle: "Couldn't save solution" },
  })
}

export function useDeleteSolution() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/solutions/${id}`),
    onSuccess: () => invalidateAfter(queryClient, "solution"),
    meta: { errorTitle: "Couldn't delete solution" },
  })
}

export function useReorderSolutions(problemId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: number[]) =>
      api.put<Solution[]>(`/problems/${problemId}/solutions/order`, { ids }),
    onSuccess: () => invalidateAfter(queryClient, "solution"),
    meta: { errorTitle: "Couldn't reorder solutions" },
  })
}
