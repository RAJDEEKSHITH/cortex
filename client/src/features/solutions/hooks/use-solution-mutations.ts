import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query"
import type {
  ProblemDetail,
  Solution,
  SolutionCreateInput,
  SolutionPatchInput,
} from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"
import { applyOptimistic, patch, restoreSnapshot } from "@/lib/optimistic"
import { qk } from "@/lib/query-keys"

// Solutions are read as part of ProblemDetail. Writes update that cached detail right away
// (so a new tab can be selected immediately), then invalidate as usual.

function setSolutions(
  queryClient: QueryClient,
  problemId: number,
  update: (solutions: Solution[]) => Solution[]
) {
  queryClient.setQueryData<ProblemDetail>(qk.problems.detail(problemId), (detail) =>
    detail ? { ...detail, solutions: update(detail.solutions) } : detail
  )
}

export function useCreateSolution(problemId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SolutionCreateInput) =>
      api.post<Solution>(`/problems/${problemId}/solutions`, input),
    onSuccess: (solution) => {
      setSolutions(queryClient, problemId, (list) => [...list, solution])
      return invalidateAfter(queryClient, "solution")
    },
    meta: { errorTitle: "Couldn't add solution" },
  })
}

export function useUpdateSolution() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: SolutionPatchInput }) =>
      api.patch<Solution>(`/solutions/${id}`, patch),
    onSuccess: (solution) => {
      setSolutions(queryClient, solution.problemId, (list) =>
        list.map((s) => (s.id === solution.id ? solution : s))
      )
      return invalidateAfter(queryClient, "solution")
    },
    meta: { errorTitle: "Couldn't save solution" },
  })
}

export function useDeleteSolution(problemId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/solutions/${id}`),
    onSuccess: (_data, id) => {
      setSolutions(queryClient, problemId, (list) => list.filter((s) => s.id !== id))
      return invalidateAfter(queryClient, "solution")
    },
    meta: { errorTitle: "Couldn't delete solution" },
  })
}

/** Optimistic: a dropped tab must stay where it was dropped (rolled back + toast on error). */
export function useReorderSolutions(problemId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: number[]) =>
      api.put<Solution[]>(`/problems/${problemId}/solutions/order`, { ids }),
    onMutate: (ids) =>
      applyOptimistic(queryClient, [
        patch<ProblemDetail>(qk.problems.detail(problemId), (detail) => {
          const byId = new Map(detail.solutions.map((s) => [s.id, s]))
          const solutions = ids.flatMap((id) => byId.get(id) ?? [])
          return { ...detail, solutions }
        }),
      ]),
    onError: (_error, _ids, snapshot) => restoreSnapshot(queryClient, snapshot),
    onSettled: () => invalidateAfter(queryClient, "solution"),
    meta: { errorTitle: "Couldn't reorder solutions" },
  })
}
