import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { BoardResponse, RevisionMoveInput, RevisionMoveResponse } from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"
import { applyOptimistic, patch, restoreSnapshot } from "@/lib/optimistic"
import { qk, type BoardFilters } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"
import { problemFieldPatches } from "@/features/problems/problem-cache"
import { moveCardInBoard } from "../board-move"

export function useBoard(filters: BoardFilters = {}) {
  return useQuery({
    queryKey: qk.revision.board(filters),
    queryFn: () => api.get<BoardResponse>(`/revision/board${toQueryString(filters)}`),
  })
}

/**
 * Every revision status change (board drag, list `r`, problem page dropdown, session).
 * Optimistic on the board and on every cached copy of the problem.
 */
export function useMoveRevision() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (move: RevisionMoveInput) => api.post<RevisionMoveResponse>("/revision/move", move),
    onMutate: (move) =>
      applyOptimistic(queryClient, [
        patch<BoardResponse>(qk.revision.boards(), (board) => moveCardInBoard(board, move)),
        ...problemFieldPatches(move.problemId, { revisionStatus: move.status }),
      ]),
    onError: (_error, _move, snapshot) => restoreSnapshot(queryClient, snapshot),
    onSettled: () => invalidateAfter(queryClient, "revision"),
    meta: { errorTitle: "Couldn't move problem" },
  })
}
