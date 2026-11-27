import { BOARD_COLUMNS, type BoardResponse, type RevisionMoveInput } from "@cortex/shared"

/**
 * Client mirror of the server's move rules (IMPLEMENTATION.md §7.2) for optimistic updates:
 * land below `beforeId` / above `afterId`; no neighbors → same column is a no-op, another column
 * appends at the bottom; `none` removes the card. A card not on this board is left to the refetch.
 */
export function moveCardInBoard(board: BoardResponse, move: RevisionMoveInput): BoardResponse {
  const from = BOARD_COLUMNS.find((col) => board[col].some((card) => card.id === move.problemId))
  if (!from) return board

  const source = board[from]
  const sourceIndex = source.findIndex((card) => card.id === move.problemId)
  const card = source[sourceIndex]
  if (!card) return board

  const next: BoardResponse = { ...board, [from]: source.filter((c) => c.id !== move.problemId) }
  if (move.status === "none") return next

  const target = [...next[move.status]]
  const afterIndex = move.afterId != null ? target.findIndex((c) => c.id === move.afterId) : -1
  const beforeIndex = move.beforeId != null ? target.findIndex((c) => c.id === move.beforeId) : -1

  let index: number
  if (afterIndex >= 0) index = afterIndex
  else if (beforeIndex >= 0) index = beforeIndex + 1
  else if (from === move.status) index = sourceIndex
  else index = target.length

  target.splice(index, 0, card)
  return { ...next, [move.status]: target }
}
