import {
  BOARD_COLUMNS,
  type BoardCard,
  type BoardColumn,
  type BoardQuery,
  type BoardResponse,
  REVISION_STATUS_LABELS,
  type RevisionMoveInput,
  type RevisionMoveResponse,
} from "@cortex/shared"
import { and, asc, eq, inArray, max, ne, sql, type SQL } from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { problems } from "../db/schema"
import { conflict, found } from "../lib/errors"
import { type Neighbors, placeBetween, positionBetween } from "../lib/positions"
import { hasAnyPattern, PROBLEM_ID } from "./filters"
import { patternsOf } from "./problems"

const revisionCount = sql<number>`(select count(*) from attempts a
  where a.problem_id = ${PROBLEM_ID} and a.type = 'revision')`

export function getBoard(db: DbExecutor, query: BoardQuery): BoardResponse {
  const conditions: SQL[] = [ne(problems.revisionStatus, "none")]
  if (query.platform) conditions.push(inArray(problems.platform, query.platform))
  if (query.pattern) conditions.push(hasAnyPattern(query.pattern))

  const rows = db
    .select({
      id: problems.id,
      title: problems.title,
      url: problems.url,
      platform: problems.platform,
      difficultyLabel: problems.difficultyLabel,
      rating: problems.rating,
      keyInsight: problems.keyInsight,
      lastActivityOn: problems.lastActivityOn,
      revisionStatusChangedAt: problems.revisionStatusChangedAt,
      revisionStatus: problems.revisionStatus,
      revisionCount,
    })
    .from(problems)
    .where(and(...conditions))
    .orderBy(asc(problems.boardPosition), asc(problems.id))
    .all()

  const patterns = patternsOf(
    db,
    rows.map((r) => r.id)
  )
  const board: BoardResponse = { to_revise: [], revising: [], confident: [] }
  for (const { revisionStatus, ...row } of rows) {
    if (revisionStatus === "none") continue
    const card: BoardCard = { ...row, patterns: patterns.get(row.id) ?? [] }
    board[revisionStatus].push(card)
  }
  return board
}

/** Position after the last card of a column (0 when empty). */
export function columnEndPosition(db: DbExecutor, column: BoardColumn): number {
  const row = db
    .select({ last: max(problems.boardPosition) })
    .from(problems)
    .where(eq(problems.revisionStatus, column))
    .get()
  return positionBetween({ before: row?.last ?? null, after: null })
}

function isBoardColumn(status: string): status is BoardColumn {
  return (BOARD_COLUMNS as readonly string[]).includes(status)
}

export function moveCard(db: Db, input: RevisionMoveInput): RevisionMoveResponse {
  return db.transaction((tx) => {
    const { problemId, status } = input
    const card = found(
      tx
        .select({ status: problems.revisionStatus, position: problems.boardPosition })
        .from(problems)
        .where(eq(problems.id, problemId))
        .get(),
      `Problem ${problemId} not found`
    )
    const changedColumn = card.status !== status
    const changedAt = changedColumn ? new Date().toISOString() : undefined

    if (!isBoardColumn(status)) {
      tx.update(problems)
        .set({ revisionStatus: "none", boardPosition: 0, revisionStatusChangedAt: null })
        .where(eq(problems.id, problemId))
        .run()
      return { id: problemId, status, position: 0 }
    }

    const beforeId = input.beforeId ?? null
    const afterId = input.afterId ?? null
    if (!changedColumn && beforeId === null && afterId === null) {
      return { id: problemId, status, position: card.position }
    }

    const neighborPosition = (id: number | null): number | null => {
      if (id === null) return null
      const row = tx
        .select({ status: problems.revisionStatus, position: problems.boardPosition })
        .from(problems)
        .where(eq(problems.id, id))
        .get()
      if (row?.status !== status) {
        throw conflict(`Problem ${id} isn't in ${REVISION_STATUS_LABELS[status]} any more`)
      }
      return row.position
    }
    const readNeighbors = (): Neighbors => ({
      before: neighborPosition(beforeId),
      after: neighborPosition(afterId),
    })

    const neighbors = readNeighbors()
    if (
      neighbors.before !== null &&
      neighbors.after !== null &&
      neighbors.before >= neighbors.after
    ) {
      throw conflict("The board changed — beforeId must be directly above afterId")
    }

    let position: number
    if (beforeId === null && afterId === null) {
      // No drop target (keyboard move, "Move to…"): append to the column.
      position = columnEndPosition(tx, status)
    } else {
      position = placeBetween(neighbors, () => {
        renormalizeColumn(tx, status, problemId)
        return readNeighbors()
      })
    }

    tx.update(problems)
      .set({
        revisionStatus: status,
        boardPosition: position,
        ...(changedAt ? { revisionStatusChangedAt: changedAt } : {}),
      })
      .where(eq(problems.id, problemId))
      .run()
    return { id: problemId, status, position }
  })
}

/** Rewrites a column's positions as 0, 1, 2, … (keeping order), leaving out the moving card. */
function renormalizeColumn(db: DbExecutor, column: BoardColumn, movingId: number): void {
  const ids = db
    .select({ id: problems.id })
    .from(problems)
    .where(and(eq(problems.revisionStatus, column), ne(problems.id, movingId)))
    .orderBy(asc(problems.boardPosition), asc(problems.id))
    .all()
  ids.forEach(({ id }, position) => {
    db.update(problems).set({ boardPosition: position }).where(eq(problems.id, id)).run()
  })
}
