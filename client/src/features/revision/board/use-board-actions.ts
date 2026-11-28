import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import type { BoardCard, BoardColumn, BoardResponse } from "@cortex/shared"
import { qk, type BoardFilters } from "@/lib/query-keys"
import { useMoveRevision } from "../hooks/use-revision"
import { locate, neighborsOf } from "./board-model"
import { sessionUrl } from "./use-board-filters"

/** Card actions shared by the keyboard shortcuts and the context menu. */
export function useBoardActions(filters: BoardFilters) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const move = useMoveRevision()

  /** A neighbor that left the column since (removed too, moved) would be a 409 — drop it. */
  function stillThere(id: number | null, column: BoardColumn): number | null {
    const board = queryClient.getQueryData<BoardResponse>(qk.revision.board(filters))
    return id !== null && board && locate(board, id)?.column === column ? id : null
  }

  return {
    open: (card: BoardCard) => void navigate(`/problems/${card.id}`),

    openLink: (card: BoardCard) => {
      if (!card.url) return void toast("No link saved for this problem")
      window.open(card.url, "_blank", "noopener,noreferrer")
    },

    /** No neighbors → the server appends it to the bottom of the target column (§7.2). */
    moveTo: (card: BoardCard, column: BoardColumn) =>
      move.mutate({ problemId: card.id, status: column }),

    /** Removes from the board; Undo puts it back between the same neighbors. */
    remove: (card: BoardCard, board: BoardResponse) => {
      const at = locate(board, card.id)
      if (!at) return
      const { beforeId, afterId } = neighborsOf(board, at)
      const undo = () =>
        move.mutate({
          problemId: card.id,
          status: at.column,
          beforeId: stillThere(beforeId, at.column),
          afterId: stillThere(afterId, at.column),
        })
      // mutateAsync: every removal gets its own toast (mutate's callbacks only follow the latest
      // call). Errors are already toasted by the mutation cache.
      move
        .mutateAsync({ problemId: card.id, status: "none" })
        .then(() =>
          toast.success(`Removed ${card.title} from the board`, {
            action: { label: "Undo", onClick: undo },
          })
        )
        .catch(() => undefined)
    },

    startSession: (card?: BoardCard) => void navigate(sessionUrl(filters, card?.id)),
  }
}

export type BoardActions = ReturnType<typeof useBoardActions>
