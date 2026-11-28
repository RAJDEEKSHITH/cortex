import { useEffect, useState, type RefObject } from "react"
import { BOARD_COLUMNS, type BoardCard, type BoardResponse } from "@cortex/shared"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { columnStep, locate, type CardLocation } from "./board-model"
import type { BoardActions } from "./use-board-actions"

function firstCard(board: BoardResponse): BoardCard | undefined {
  for (const column of BOARD_COLUMNS) if (board[column][0]) return board[column][0]
  return undefined
}

/** Nearest non-empty column in `delta`'s direction, same row (clamped to its length). */
function across(board: BoardResponse, at: CardLocation, delta: number): BoardCard | undefined {
  for (let col = columnStep(at.column, delta); col; col = columnStep(col, delta)) {
    const cards = board[col]
    if (cards.length > 0) return cards[Math.min(at.index, cards.length - 1)]
  }
  return undefined
}

/** Card selection + the board shortcuts (§9.9 keyboard). */
export function useBoardKeyboard(
  board: BoardResponse | undefined,
  actions: BoardActions,
  containerRef: RefObject<HTMLElement | null>
) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // By id, so it survives refetches and moves; a card that left the board clears it.
  const at = board && selectedId !== null ? locate(board, selectedId) : null
  const selected = board && at ? board[at.column][at.index] : undefined

  useEffect(() => {
    if (selectedId === null) return
    const node = containerRef.current?.querySelector(`[data-card-id="${selectedId}"]`)
    node?.scrollIntoView({ block: "nearest" })
  }, [selectedId, containerRef])

  function select(card: BoardCard | undefined) {
    if (card) setSelectedId(card.id)
  }

  function withSelection(run: (board: BoardResponse, at: CardLocation, card: BoardCard) => void) {
    return () => {
      if (!board) return
      if (!at || !selected) return select(firstCard(board))
      run(board, at, selected)
    }
  }

  const vertical = (delta: number) => withSelection((b, a) => select(b[a.column][a.index + delta]))
  const horizontal = (delta: number) => withSelection((b, a) => select(across(b, a, delta)))
  const shift = (delta: number) =>
    withSelection((_, a, card) => {
      const target = columnStep(a.column, delta)
      if (target) actions.moveTo(card, target)
    })

  useShortcut("board.down", vertical(1))
  useShortcut("board.up", vertical(-1))
  useShortcut("board.left", horizontal(-1))
  useShortcut("board.right", horizontal(1))
  useShortcut("board.move-left", shift(-1))
  useShortcut("board.move-right", shift(1))
  useShortcut("board.open", () => selected && actions.open(selected))
  useShortcut("board.remove", () => {
    if (!board || !at || !selected) return
    // Keep the keyboard flow going: select the card that takes its place (or the one above).
    const column = board[at.column]
    select(column[at.index + 1] ?? column[at.index - 1])
    actions.remove(selected, board)
  })
  useShortcut("board.start-session", () => actions.startSession())

  return { selectedId, setSelectedId }
}
