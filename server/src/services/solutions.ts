import type { Solution, SolutionCreateData, SolutionPatchData } from "@cortex/shared"
import { asc, count, eq } from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { problems, solutions } from "../db/schema"
import { badRequest, found } from "../lib/errors"
import { syncProblemSearch } from "./search"

function assertProblem(db: DbExecutor, problemId: number): void {
  found(
    db.select({ id: problems.id }).from(problems).where(eq(problems.id, problemId)).get(),
    `Problem ${problemId} not found`
  )
}

function getSolutionRow(db: DbExecutor, id: number): Solution {
  return found(
    db.select().from(solutions).where(eq(solutions.id, id)).get(),
    `Solution ${id} not found`
  )
}

/** In display order. */
export function listSolutions(db: DbExecutor, problemId: number): Solution[] {
  return db
    .select()
    .from(solutions)
    .where(eq(solutions.problemId, problemId))
    .orderBy(asc(solutions.position), asc(solutions.id))
    .all()
}

/** Rewrites positions as 0, 1, 2, … in the given order. */
function writePositions(db: DbExecutor, ids: readonly number[]): void {
  ids.forEach((id, position) => {
    db.update(solutions).set({ position }).where(eq(solutions.id, id)).run()
  })
}

export function createSolution(db: Db, problemId: number, data: SolutionCreateData): Solution {
  return db.transaction((tx) => {
    assertProblem(tx, problemId)
    const { n } = tx
      .select({ n: count() })
      .from(solutions)
      .where(eq(solutions.problemId, problemId))
      .get() ?? { n: 0 }
    const solution = tx
      .insert(solutions)
      .values({ ...data, problemId, position: n })
      .returning()
      .get()
    syncProblemSearch(tx, problemId)
    return solution
  })
}

export function patchSolution(db: Db, id: number, data: SolutionPatchData): Solution {
  return db.transaction((tx) => {
    const { problemId } = getSolutionRow(tx, id)
    const solution = tx.update(solutions).set(data).where(eq(solutions.id, id)).returning().get()
    syncProblemSearch(tx, problemId)
    return solution
  })
}

export function deleteSolution(db: Db, id: number): void {
  db.transaction((tx) => {
    const { problemId } = getSolutionRow(tx, id)
    tx.delete(solutions).where(eq(solutions.id, id)).run()
    writePositions(
      tx,
      listSolutions(tx, problemId).map((s) => s.id)
    )
    syncProblemSearch(tx, problemId)
  })
}

export function reorderSolutions(db: Db, problemId: number, ids: number[]): Solution[] {
  return db.transaction((tx) => {
    assertProblem(tx, problemId)
    const current = new Set(listSolutions(tx, problemId).map((s) => s.id))
    if (ids.length !== current.size || ids.some((id) => !current.has(id))) {
      throw badRequest("Send every solution id of this problem exactly once")
    }
    writePositions(tx, ids)
    return listSolutions(tx, problemId)
  })
}
