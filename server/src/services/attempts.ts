import {
  type Attempt,
  attemptOutcomeIssue,
  type AttemptCreateData,
  type AttemptPatchData,
  type AttemptType,
  isSuccessOutcome,
  type MistakeId,
  type Outcome,
  todayLocal,
} from "@cortex/shared"
import { asc, desc, eq, inArray } from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { attemptMistakes, attempts, problems } from "../db/schema"
import { badRequest, found } from "../lib/errors"
import { recomputeProblemDerived } from "./problems"

type AttemptRow = typeof attempts.$inferSelect

export interface AttemptValues {
  type: AttemptType
  outcome: Outcome | null
  date: string
  timeTakenMin: number | null
  notes: string
  mistakes: MistakeId[]
}

// ── Reads ───────────────────────────────────────────────────────────────────

export function mistakesOf(db: DbExecutor, attemptIds: number[]): Map<number, MistakeId[]> {
  const map = new Map<number, MistakeId[]>()
  if (attemptIds.length === 0) return map
  const rows = db
    .select()
    .from(attemptMistakes)
    .where(inArray(attemptMistakes.attemptId, attemptIds))
    .orderBy(asc(attemptMistakes.attemptId))
    .all()
  for (const row of rows) {
    const list = map.get(row.attemptId)
    if (list) list.push(row.mistakeId)
    else map.set(row.attemptId, [row.mistakeId])
  }
  return map
}

export function withMistakes(db: DbExecutor, rows: AttemptRow[]): Attempt[] {
  const mistakes = mistakesOf(
    db,
    rows.map((r) => r.id)
  )
  return rows.map((r) => ({ ...r, mistakes: mistakes.get(r.id) ?? [] }))
}

/** Newest first. */
export function listProblemAttempts(db: DbExecutor, problemId: number): Attempt[] {
  const rows = db
    .select()
    .from(attempts)
    .where(eq(attempts.problemId, problemId))
    .orderBy(desc(attempts.date), desc(attempts.id))
    .all()
  return withMistakes(db, rows)
}

function getAttemptRow(db: DbExecutor, id: number): AttemptRow {
  return found(
    db.select().from(attempts).where(eq(attempts.id, id)).get(),
    `Attempt ${id} not found`
  )
}

function getAttempt(db: DbExecutor, id: number): Attempt {
  const [attempt] = withMistakes(db, [getAttemptRow(db, id)])
  return found(attempt, `Attempt ${id} not found`)
}

// ── Rules ───────────────────────────────────────────────────────────────────

interface SequenceItem {
  id: number
  type: AttemptType
  outcome: Outcome | null
  date: string
}

/** History order: by date, then by id (on the same day, the attempt logged later is later). */
function isEarlier(a: SequenceItem, b: SequenceItem): boolean {
  return a.date < b.date || (a.date === b.date && a.id < b.id)
}

/**
 * The history must read in order: `solve` attempts up to the first successful solve, `resolve`
 * attempts only after it. Returns the violating attempts with a message.
 */
function sequenceViolations(items: readonly SequenceItem[]): Map<number, string> {
  let first: SequenceItem | null = null
  for (const a of items) {
    if (a.type === "solve" && isSuccessOutcome(a.outcome) && (!first || isEarlier(a, first))) {
      first = a
    }
  }
  const out = new Map<number, string>()
  for (const a of items) {
    if (a.type === "solve" && first && isEarlier(first, a)) {
      out.set(a.id, `Already solved on ${first.date} — log a re-solve instead`)
    } else if (a.type === "resolve" && !first) {
      out.set(a.id, "Not solved yet — log a solve, not a re-solve")
    } else if (a.type === "resolve" && first && isEarlier(a, first)) {
      out.set(a.id, `A re-solve can't come before the first solve (${first.date})`)
    }
  }
  return out
}

/**
 * Rejects a change that makes the history inconsistent. Only *new* violations count, so a history
 * that is already off (e.g. after deleting the first solve) doesn't block unrelated edits.
 */
function assertSequence(before: SequenceItem[], after: SequenceItem[], changedId: number): void {
  const old = sequenceViolations(before)
  const now = sequenceViolations(after)
  const own = now.get(changedId)
  if (own) throw badRequest(own)
  for (const [id, message] of now) {
    if (old.has(id)) continue
    const other = after.find((a) => a.id === id)
    const label = other?.type === "resolve" ? "re-solve" : "solve"
    throw badRequest(`That would make the ${label} on ${other?.date ?? "?"} invalid: ${message}`)
  }
}

function assertNotFuture(date: string): void {
  if (date > todayLocal()) throw badRequest("An attempt can't be dated in the future")
}

function sequenceOf(db: DbExecutor, problemId: number): SequenceItem[] {
  return db
    .select({
      id: attempts.id,
      type: attempts.type,
      outcome: attempts.outcome,
      date: attempts.date,
    })
    .from(attempts)
    .where(eq(attempts.problemId, problemId))
    .all()
}

// ── Writes ──────────────────────────────────────────────────────────────────

function replaceMistakes(db: DbExecutor, attemptId: number, mistakes: MistakeId[]): void {
  db.delete(attemptMistakes).where(eq(attemptMistakes.attemptId, attemptId)).run()
  if (mistakes.length === 0) return
  db.insert(attemptMistakes)
    .values(mistakes.map((mistakeId) => ({ attemptId, mistakeId })))
    .run()
}

/**
 * Inserts an attempt after checking the date and sequence rules. The caller recomputes the
 * problem's derived fields (it may insert more first).
 */
export function insertAttempt(db: DbExecutor, problemId: number, values: AttemptValues): number {
  assertNotFuture(values.date)
  const existing = sequenceOf(db, problemId)
  // Not inserted yet: it gets the highest id, so it counts as the latest attempt of its day.
  const pendingId = Number.MAX_SAFE_INTEGER
  assertSequence(existing, [...existing, { ...values, id: pendingId }], pendingId)
  const { mistakes, ...row } = values
  const { id } = db
    .insert(attempts)
    .values({ ...row, problemId })
    .returning({ id: attempts.id })
    .get()
  replaceMistakes(db, id, mistakes)
  return id
}

export function createAttempt(db: Db, problemId: number, data: AttemptCreateData): Attempt {
  return db.transaction((tx) => {
    found(
      tx.select({ id: problems.id }).from(problems).where(eq(problems.id, problemId)).get(),
      `Problem ${problemId} not found`
    )
    const id = insertAttempt(tx, problemId, data)
    recomputeProblemDerived(tx, problemId)
    return getAttempt(tx, id)
  })
}

export function patchAttempt(db: Db, id: number, data: AttemptPatchData): Attempt {
  return db.transaction((tx) => {
    const current = getAttemptRow(tx, id)
    const { mistakes, ...fields } = data
    const merged = { ...current, ...fields }

    const issue = attemptOutcomeIssue(merged.type, merged.outcome)
    if (issue) throw badRequest(issue)
    if (fields.date !== undefined) assertNotFuture(fields.date)
    const before = sequenceOf(tx, current.problemId)
    assertSequence(
      before,
      before.map((a) => (a.id === id ? merged : a)),
      id
    )

    if (Object.keys(fields).length > 0) {
      tx.update(attempts).set(fields).where(eq(attempts.id, id)).run()
    }
    if (mistakes !== undefined) replaceMistakes(tx, id, mistakes)
    recomputeProblemDerived(tx, current.problemId)
    return getAttempt(tx, id)
  })
}

export function deleteAttempt(db: Db, id: number): void {
  db.transaction((tx) => {
    const current = getAttemptRow(tx, id)
    tx.delete(attempts).where(eq(attempts.id, id)).run()
    recomputeProblemDerived(tx, current.problemId)
  })
}
