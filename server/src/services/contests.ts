import type {
  Contest,
  ContestCreateData,
  ContestDetail,
  ContestListItem,
  ContestListQuery,
  ContestPatchData,
  RatingHistoryQuery,
  RatingPoint,
  UpsolveItem,
} from "@cortex/shared"
import { and, asc, desc, eq, getTableColumns, inArray, isNotNull, sql } from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { contests, problems } from "../db/schema"
import { found, notFound } from "../lib/errors"
import { PROBLEM_ID } from "./filters"
import { selectProblemListItems } from "./problems"

/** Table-qualified for the correlated subqueries below (see `PROBLEM_ID`). */
const CONTEST_ID = sql.raw(`"contests"."id"`)

function resultCount(result: string) {
  return sql<number>`(select count(*) from problems p
    where p.contest_id = ${CONTEST_ID} and p.contest_result = ${result})`
}

const listSelection = {
  ...getTableColumns(contests),
  solvedInContest: resultCount("in_contest"),
  upsolved: resultCount("upsolved"),
  upsolvePending: resultCount("upsolve_pending"),
}

function ratingDelta(c: Pick<Contest, "ratingBefore" | "ratingAfter">): number | null {
  return c.ratingBefore === null || c.ratingAfter === null ? null : c.ratingAfter - c.ratingBefore
}

function withDelta<T extends Contest>(row: T): T & { ratingDelta: number | null } {
  return { ...row, ratingDelta: ratingDelta(row) }
}

export function listContests(db: DbExecutor, query: ContestListQuery): ContestListItem[] {
  return db
    .select(listSelection)
    .from(contests)
    .where(query.platform ? eq(contests.platform, query.platform) : undefined)
    .orderBy(desc(contests.date), desc(contests.id))
    .all()
    .map(withDelta)
}

export function getContestDetail(db: DbExecutor, id: number): ContestDetail {
  const row = found(
    db.select(listSelection).from(contests).where(eq(contests.id, id)).get(),
    `Contest ${id} not found`
  )
  const contestProblems = selectProblemListItems(db, eq(problems.contestId, id), [
    asc(problems.createdAt),
    asc(problems.id),
  ])
  return { ...withDelta(row), problems: contestProblems }
}

export function createContest(db: Db, data: ContestCreateData): ContestDetail {
  return db.transaction((tx) => {
    const { id } = tx.insert(contests).values(data).returning({ id: contests.id }).get()
    return getContestDetail(tx, id)
  })
}

export function patchContest(db: Db, id: number, data: ContestPatchData): ContestDetail {
  return db.transaction((tx) => {
    const result = tx.update(contests).set(data).where(eq(contests.id, id)).run()
    if (result.changes === 0) throw notFound(`Contest ${id} not found`)
    return getContestDetail(tx, id)
  })
}

/** Its problems stay; the FK nulls their contest link. */
export function deleteContest(db: Db, id: number): void {
  const result = db.delete(contests).where(eq(contests.id, id)).run()
  if (result.changes === 0) throw notFound(`Contest ${id} not found`)
}

/** Pending contest problems, oldest contest first. */
export function upsolveQueue(db: DbExecutor): UpsolveItem[] {
  const contestDate = sql`(select c.date from contests c where c.id = "problems"."contest_id")`
  const items = selectProblemListItems(
    db,
    and(eq(problems.contestResult, "upsolve_pending"), isNotNull(problems.contestId)),
    [asc(contestDate), asc(PROBLEM_ID)]
  )
  const ids = [...new Set(items.flatMap((i) => (i.contestId === null ? [] : [i.contestId])))]
  const refs = new Map(
    ids.length === 0
      ? []
      : db
          .select({ id: contests.id, name: contests.name, date: contests.date })
          .from(contests)
          .where(inArray(contests.id, ids))
          .all()
          .map((c) => [c.id, c] as const)
  )
  return items.flatMap((item) => {
    const contest = item.contestId === null ? undefined : refs.get(item.contestId)
    return contest ? [{ ...item, contest }] : []
  })
}

/** Rated contests with a known rating after, in date order. */
export function ratingHistory(db: DbExecutor, query: RatingHistoryQuery): RatingPoint[] {
  return db
    .select()
    .from(contests)
    .where(
      and(
        eq(contests.isRated, true),
        isNotNull(contests.ratingAfter),
        query.platform ? eq(contests.platform, query.platform) : undefined
      )
    )
    .orderBy(asc(contests.date), asc(contests.id))
    .all()
    .flatMap((c) =>
      c.ratingAfter === null
        ? []
        : [
            {
              date: c.date,
              rating: c.ratingAfter,
              contestId: c.id,
              name: c.name,
              platform: c.platform,
              rank: c.rank,
              ratingDelta: ratingDelta(c),
            },
          ]
    )
}
