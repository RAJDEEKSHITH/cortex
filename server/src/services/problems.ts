import { eq, sql } from "drizzle-orm"
import type { DbExecutor } from "../db/client"
import { attempts, problems } from "../db/schema"

/**
 * Recomputes a problem's derived fields from its attempt log (IMPLEMENTATION.md §7.1).
 * Call inside the same transaction after any attempt create/update/delete.
 */
export function recomputeProblemDerived(db: DbExecutor, problemId: number): void {
  const derived = db
    .select({
      firstSolvedOn: sql<string | null>`min(case
        when ${attempts.type} in ('solve', 'resolve') and ${attempts.outcome} <> 'failed'
        then ${attempts.date} end)`,
      lastActivityOn: sql<string | null>`max(${attempts.date})`,
    })
    .from(attempts)
    .where(eq(attempts.problemId, problemId))
    .get()

  const current = db
    .select({ contestResult: problems.contestResult })
    .from(problems)
    .where(eq(problems.id, problemId))
    .get()
  if (!current) return

  const firstSolvedOn = derived?.firstSolvedOn ?? null
  const contestResult =
    current.contestResult === "upsolve_pending" && firstSolvedOn !== null
      ? "upsolved"
      : current.contestResult

  db.update(problems)
    .set({ firstSolvedOn, lastActivityOn: derived?.lastActivityOn ?? null, contestResult })
    .where(eq(problems.id, problemId))
    .run()
}
