import { useState } from "react"
import type { AttemptType, BoardCard, BoardColumn, BoardResponse, Outcome } from "@cortex/shared"
import { locate } from "../board/board-model"

export interface SessionItem {
  card: BoardCard
  /** Column at the start of the session. */
  from: BoardColumn
}

export interface LoggedAttempt {
  type: AttemptType
  outcome: Outcome | null
}

export interface ItemResult {
  attempts: LoggedAttempt[]
  movedTo: BoardColumn | null
}

/** Number of hideable sections: key insight, solutions, notes. */
export const SECTION_COUNT = 3

/** To Revise then Revising, board order; `startId` (context menu) goes first, from any column. */
export function buildQueue(board: BoardResponse, startId: number | null): SessionItem[] {
  const items: SessionItem[] = [
    ...board.to_revise.map((card) => ({ card, from: "to_revise" as const })),
    ...board.revising.map((card) => ({ card, from: "revising" as const })),
  ]
  if (startId === null) return items
  const at = locate(board, startId)
  const start = at ? board[at.column][at.index] : undefined
  if (!at || !start) return items
  return [{ card: start, from: at.column }, ...items.filter((i) => i.card.id !== startId)]
}

const EMPTY_RESULT: ItemResult = { attempts: [], movedTo: null }

/**
 * Session progress. The queue is a snapshot taken when the board first loads, so moving cards
 * (which refetches the board) never reshuffles the session.
 */
export function useSession(board: BoardResponse | undefined, startId: number | null) {
  const [queue, setQueue] = useState<SessionItem[] | null>(null)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [results, setResults] = useState<Record<number, ItemResult>>({})

  if (queue === null && board) setQueue(buildQueue(board, startId))

  const current = queue?.[index]
  const resultOf = (id: number) => results[id] ?? EMPTY_RESULT

  function update(id: number, change: (r: ItemResult) => ItemResult) {
    setResults((all) => ({ ...all, [id]: change(all[id] ?? EMPTY_RESULT) }))
  }

  return {
    queue,
    index,
    current,
    /** Next item, for prefetching its details. */
    next: queue?.[index + 1],
    done: queue !== null && index >= queue.length,
    revealed,
    results,
    resultOf,
    reveal: (count: number) => setRevealed((r) => Math.min(Math.max(r, count), SECTION_COUNT)),
    revealNext: () => setRevealed((r) => Math.min(r + 1, SECTION_COUNT)),
    recordAttempt: (id: number, attempt: LoggedAttempt) =>
      update(id, (r) => ({ ...r, attempts: [...r.attempts, attempt] })),
    /** Records where the card went and moves on to the next problem. */
    finish: (id: number, movedTo: BoardColumn) => {
      update(id, (r) => ({ ...r, movedTo }))
      setIndex((i) => i + 1)
      setRevealed(0)
    },
  }
}

export type Session = ReturnType<typeof useSession>
