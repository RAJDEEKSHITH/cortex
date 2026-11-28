import {
  type CheckUrlResponse,
  ERROR_CODES,
  FTS_MIN_QUERY_LENGTH,
  type Outcome,
  type PatternId,
  type ProblemCreateData,
  type ProblemDetail,
  type ProblemListItem,
  type ProblemListQuery,
  type ProblemListResponse,
  type ProblemPatchData,
  type TagCount,
} from "@cortex/shared"
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gte,
  inArray,
  isNull,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { attempts, contests, problemPatterns, problems, problemTags } from "../db/schema"
import { AppError, badRequest, found, notFound } from "../lib/errors"
import { insertAttempt, listProblemAttempts } from "./attempts"
import { containsPattern, hasAnyPattern, PROBLEM_ID } from "./filters"
import { columnEndPosition } from "./revision"
import { ftsProblemIds, syncProblemSearch, toMatchQuery } from "./search"
import { listSolutions } from "./solutions"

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
  let contestResult = current.contestResult
  if (contestResult === "upsolve_pending" && firstSolvedOn !== null) contestResult = "upsolved"
  // Deleting the only successful attempt puts it back in the upsolve queue.
  if (contestResult === "upsolved" && firstSolvedOn === null) contestResult = "upsolve_pending"

  db.update(problems)
    .set({ firstSolvedOn, lastActivityOn: derived?.lastActivityOn ?? null, contestResult })
    .where(eq(problems.id, problemId))
    .run()
}

// ── List items (shared with contests / upsolve queue) ───────────────────────

const { notesMd: _notes, ...listColumns } = getTableColumns(problems)

/** Outcome of the first successful attempt (by date, then id). */
const firstOutcome = sql<Outcome | null>`(select a.outcome from attempts a
  where a.problem_id = ${PROBLEM_ID} and a.type in ('solve', 'resolve') and a.outcome <> 'failed'
  order by a.date, a.id limit 1)`

export const problemListSelection = {
  ...listColumns,
  solutionCount: sql<number>`(select count(*) from solutions s where s.problem_id = ${PROBLEM_ID})`,
  attemptCount: sql<number>`(select count(*) from attempts a where a.problem_id = ${PROBLEM_ID})`,
  firstOutcome,
}

/** Pattern ids per problem, in the order they were added. */
export function patternsOf(db: DbExecutor, problemIds: number[]): Map<number, PatternId[]> {
  const map = new Map<number, PatternId[]>()
  if (problemIds.length === 0) return map
  const rows = db
    .select({ problemId: problemPatterns.problemId, patternId: problemPatterns.patternId })
    .from(problemPatterns)
    .where(inArray(problemPatterns.problemId, problemIds))
    .orderBy(sql`rowid`)
    .all()
  for (const row of rows) {
    const list = map.get(row.problemId)
    if (list) list.push(row.patternId)
    else map.set(row.problemId, [row.patternId])
  }
  return map
}

function tagsOf(db: DbExecutor, problemIds: number[]): Map<number, string[]> {
  const map = new Map<number, string[]>()
  if (problemIds.length === 0) return map
  const rows = db
    .select({ problemId: problemTags.problemId, tag: problemTags.tag })
    .from(problemTags)
    .where(inArray(problemTags.problemId, problemIds))
    .orderBy(sql`rowid`)
    .all()
  for (const row of rows) {
    const list = map.get(row.problemId)
    if (list) list.push(row.tag)
    else map.set(row.problemId, [row.tag])
  }
  return map
}

/** Adds `patterns` and `tags` to rows selected with `problemListSelection`. */
export function withPatternsAndTags<R extends { id: number }>(
  db: DbExecutor,
  rows: R[]
): (R & { patterns: PatternId[]; tags: string[] })[] {
  const ids = rows.map((r) => r.id)
  const patterns = patternsOf(db, ids)
  const tags = tagsOf(db, ids)
  return rows.map((r) => ({ ...r, patterns: patterns.get(r.id) ?? [], tags: tags.get(r.id) ?? [] }))
}

export function selectProblemListItems(
  db: DbExecutor,
  where: SQL | undefined,
  orderBy: SQL[]
): ProblemListItem[] {
  const rows = db
    .select(problemListSelection)
    .from(problems)
    .where(where)
    .orderBy(...orderBy)
    .all()
  return withPatternsAndTags(db, rows)
}

// ── List ────────────────────────────────────────────────────────────────────

const createdOn = sql`date(${problems.createdAt}, 'localtime')`

/**
 * Search box: full-text (title, key insight, notes, solutions) from FTS_MIN_QUERY_LENGTH chars,
 * title-only before that. The title substring match is kept alongside FTS so mid-word text
 * ("sum" in "TwoSum") still finds what it found before.
 */
function textFilter(text: string): SQL | undefined {
  const title = sql`${problems.title} like ${containsPattern(text)} escape '\\'`
  const match = text.length >= FTS_MIN_QUERY_LENGTH ? toMatchQuery(text) : null
  return match === null ? title : or(title, sql`${PROBLEM_ID} in (${ftsProblemIds(match)})`)
}

function listFilters(q: ProblemListQuery): SQL | undefined {
  const c: (SQL | undefined)[] = []
  if (q.q) c.push(textFilter(q.q))
  if (q.platform) c.push(inArray(problems.platform, q.platform))
  if (q.difficulty) c.push(inArray(problems.difficultyLabel, q.difficulty))
  if (q.ratingMin !== undefined) c.push(gte(problems.rating, q.ratingMin))
  if (q.ratingMax !== undefined) c.push(lte(problems.rating, q.ratingMax))
  if (q.pattern) c.push(hasAnyPattern(q.pattern))
  if (q.tag) {
    const tags = inArray(sql`pt.tag`, q.tag)
    c.push(
      sql`exists (select 1 from problem_tags pt where pt.problem_id = ${PROBLEM_ID} and ${tags})`
    )
  }
  if (q.revision) c.push(inArray(problems.revisionStatus, q.revision))
  if (q.source) c.push(eq(problems.source, q.source))
  if (q.contestId !== undefined) c.push(eq(problems.contestId, q.contestId))
  if (q.starred !== undefined) c.push(eq(problems.isStarred, q.starred))
  if (q.outcome) {
    const outcomes = q.outcome.filter((o) => o !== "unsolved")
    c.push(
      or(
        outcomes.length > 0 ? inArray(firstOutcome, outcomes) : undefined,
        q.outcome.includes("unsolved") ? isNull(problems.firstSolvedOn) : undefined
      )
    )
  }
  if (q.from !== undefined || q.to !== undefined) {
    const from = q.from ?? "0000-01-01"
    const to = q.to ?? "9999-12-31"
    if (q.dateField === "activity") {
      // Any attempt in range (heatmap click), not just the latest one.
      c.push(
        sql`exists (select 1 from attempts a where a.problem_id = ${PROBLEM_ID} and a.date between ${from} and ${to})`
      )
    } else {
      const column = q.dateField === "created" ? createdOn : problems.firstSolvedOn
      c.push(sql`${column} between ${from} and ${to}`)
    }
  }
  return and(...c)
}

const SORT_EXPRESSIONS = {
  solved: problems.firstSolvedOn,
  activity: problems.lastActivityOn,
  created: problems.createdAt,
  title: sql`${problems.title} collate nocase`,
  rating: problems.rating,
} as const

export function listProblems(db: DbExecutor, q: ProblemListQuery): ProblemListResponse {
  const where = listFilters(q)
  const key = SORT_EXPRESSIONS[q.sort]
  const dir = q.order === "asc" ? asc : desc
  // Rows without a value (unsolved, unrated) go last in both directions.
  const orderBy = [sql`${key} is null`, dir(key), dir(problems.id)]

  const rows = db
    .select(problemListSelection)
    .from(problems)
    .where(where)
    .orderBy(...orderBy)
    .limit(q.limit)
    .offset(q.offset)
    .all()
  const total = db.select({ n: count() }).from(problems).where(where).get()?.n ?? 0
  return { items: withPatternsAndTags(db, rows), total }
}

// ── Detail ──────────────────────────────────────────────────────────────────

export function getProblemDetail(db: DbExecutor, id: number): ProblemDetail {
  const row = found(
    db.select().from(problems).where(eq(problems.id, id)).get(),
    `Problem ${id} not found`
  )
  const contest =
    row.contestId === null
      ? null
      : (db
          .select({ id: contests.id, name: contests.name, date: contests.date })
          .from(contests)
          .where(eq(contests.id, row.contestId))
          .get() ?? null)
  return {
    ...row,
    patterns: patternsOf(db, [id]).get(id) ?? [],
    tags: tagsOf(db, [id]).get(id) ?? [],
    solutions: listSolutions(db, id),
    attempts: listProblemAttempts(db, id),
    contest,
  }
}

// ── Writes ──────────────────────────────────────────────────────────────────

function assertUrlFree(db: DbExecutor, url: string | null, selfId: number | null): void {
  if (url === null) return
  const clash = db
    .select({ id: problems.id })
    .from(problems)
    .where(and(eq(problems.url, url), selfId === null ? undefined : ne(problems.id, selfId)))
    .get()
  if (clash) {
    throw new AppError(409, ERROR_CODES.duplicateUrl, "A problem with this URL already exists", {
      id: clash.id,
    })
  }
}

function assertContest(db: DbExecutor, contestId: number | null): void {
  if (contestId === null) return
  const row = db.select({ id: contests.id }).from(contests).where(eq(contests.id, contestId)).get()
  if (!row) throw badRequest(`Contest ${contestId} doesn't exist`)
}

function replacePatterns(db: DbExecutor, problemId: number, patternIds: PatternId[]): void {
  db.delete(problemPatterns).where(eq(problemPatterns.problemId, problemId)).run()
  if (patternIds.length === 0) return
  db.insert(problemPatterns)
    .values(patternIds.map((patternId) => ({ problemId, patternId })))
    .run()
}

function replaceTags(db: DbExecutor, problemId: number, tags: string[]): void {
  db.delete(problemTags).where(eq(problemTags.problemId, problemId)).run()
  if (tags.length === 0) return
  db.insert(problemTags)
    .values(tags.map((tag) => ({ problemId, tag })))
    .run()
}

export function createProblem(db: Db, input: ProblemCreateData): ProblemDetail {
  return db.transaction((tx) => {
    const { patterns, tags, initialAttempt, revisionStatus, ...fields } = input
    assertUrlFree(tx, fields.url, null)
    assertContest(tx, fields.contestId)

    const onBoard = revisionStatus !== "none"
    const { id } = tx
      .insert(problems)
      .values({
        ...fields,
        revisionStatus,
        boardPosition: onBoard ? columnEndPosition(tx, revisionStatus) : 0,
        revisionStatusChangedAt: onBoard ? new Date().toISOString() : null,
      })
      .returning({ id: problems.id })
      .get()

    replacePatterns(tx, id, patterns)
    replaceTags(tx, id, tags)
    if (initialAttempt) insertAttempt(tx, id, initialAttempt)
    recomputeProblemDerived(tx, id)
    syncProblemSearch(tx, id)
    return getProblemDetail(tx, id)
  })
}

export function patchProblem(db: Db, id: number, input: ProblemPatchData): ProblemDetail {
  return db.transaction((tx) => {
    const current = found(
      tx.select().from(problems).where(eq(problems.id, id)).get(),
      `Problem ${id} not found`
    )
    const { patterns, tags, ...fields } = input
    const merged = { ...current, ...fields }
    if (
      merged.source === "practice" &&
      (merged.contestId !== null || merged.contestResult !== null)
    ) {
      throw badRequest(
        "A practice problem can't have a contest — clear contestId and contestResult too"
      )
    }
    if (fields.url !== undefined) assertUrlFree(tx, fields.url, id)
    if (fields.contestId !== undefined) assertContest(tx, fields.contestId)

    tx.update(problems)
      .set({ ...fields, updatedAt: new Date().toISOString() })
      .where(eq(problems.id, id))
      .run()
    if (patterns !== undefined) replacePatterns(tx, id, patterns)
    if (tags !== undefined) replaceTags(tx, id, tags)
    // A changed contest result may contradict the attempt log (e.g. "pending" but solved).
    recomputeProblemDerived(tx, id)
    syncProblemSearch(tx, id)
    return getProblemDetail(tx, id)
  })
}

export function deleteProblem(db: Db, id: number): void {
  db.transaction((tx) => {
    const result = tx.delete(problems).where(eq(problems.id, id)).run()
    if (result.changes === 0) throw notFound(`Problem ${id} not found`)
    syncProblemSearch(tx, id)
  })
}

// ── Small endpoints ─────────────────────────────────────────────────────────

export function checkUrl(db: DbExecutor, url: string): CheckUrlResponse {
  const row = db.select({ id: problems.id }).from(problems).where(eq(problems.url, url)).get()
  return row ? { exists: true, id: row.id } : { exists: false }
}

export function listTags(db: DbExecutor): TagCount[] {
  return db
    .select({ tag: problemTags.tag, count: count() })
    .from(problemTags)
    .groupBy(problemTags.tag)
    .orderBy(desc(count()), asc(problemTags.tag))
    .all()
}
