import {
  BOARD_COLUMNS,
  daysBetween,
  localDateOfIso,
  todayLocal,
  type BoardCard,
  type BoardColumn,
  type BoardResponse,
} from "@cortex/shared"

export const COLUMN_EMPTY_HINT: Record<BoardColumn, string> = {
  to_revise: "Right-click any problem → Add to To Revise, or press R in the problems list.",
  revising: "Drag a card here while you're working through it.",
  confident: "Problems you can solve cold land here.",
}

export function isBoardColumn(id: unknown): id is BoardColumn {
  return BOARD_COLUMNS.some((c) => c === id)
}

export interface CardLocation {
  column: BoardColumn
  index: number
}

export function locate(board: BoardResponse, id: number): CardLocation | null {
  for (const column of BOARD_COLUMNS) {
    const index = board[column].findIndex((card) => card.id === id)
    if (index >= 0) return { column, index }
  }
  return null
}

export function findCard(board: BoardResponse, id: number): BoardCard | undefined {
  const at = locate(board, id)
  return at ? board[at.column][at.index] : undefined
}

/** Neighbors of a card in its column, in the shape `POST /api/revision/move` expects. */
export function neighborsOf(board: BoardResponse, at: CardLocation) {
  const list = board[at.column]
  return { beforeId: list[at.index - 1]?.id ?? null, afterId: list[at.index + 1]?.id ?? null }
}

/** Moves a card to `to` (index in the target column, after removal) — used while dragging. */
export function placeCard(board: BoardResponse, id: number, to: CardLocation): BoardResponse {
  const from = locate(board, id)
  const card = from ? board[from.column][from.index] : undefined
  if (!from || !card) return board
  const next = { ...board, [from.column]: board[from.column].filter((c) => c.id !== id) }
  const target = [...next[to.column]]
  target.splice(Math.min(Math.max(to.index, 0), target.length), 0, card)
  return { ...next, [to.column]: target }
}

export function columnStep(column: BoardColumn, delta: number): BoardColumn | null {
  return BOARD_COLUMNS[BOARD_COLUMNS.indexOf(column) + delta] ?? null
}

/** How long a card has sat in its column: "today", "3d", "2w", "4mo". */
export function timeInColumn(changedAt: string, today = todayLocal()): string {
  const days = daysBetween(localDateOfIso(changedAt), today)
  if (days <= 0) return "today"
  if (days < 14) return `${days}d`
  if (days < 60) return `${Math.floor(days / 7)}w`
  return `${Math.floor(days / 30)}mo`
}

/** Three equal columns; shared by the board and its skeleton. */
export const BOARD_GRID = "grid grid-cols-3 items-stretch gap-4"
