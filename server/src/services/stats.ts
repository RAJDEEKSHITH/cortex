import {
  addDays,
  type Breakdown,
  categoryOfPattern,
  type DateRange,
  daysBetween,
  DIFFICULTY_LABELS,
  type HeatmapQuery,
  type HeatmapResponse,
  heatmapLevel,
  type MistakeStat,
  OTHER_MISTAKES,
  type Outcome,
  OUTCOMES,
  PATTERN_CATEGORY_IDS,
  PATTERN_IDS,
  type PatternCategoryId,
  type PatternId,
  PLATFORM_IDS,
  type PlatformId,
  previousWindowRange,
  RATING_BUCKET_IDS,
  ratingBucketOf,
  type RatingBucketId,
  type RecentAttempt,
  SOURCES,
  type SourceFilter,
  type StatsQuery,
  type StatsSummary,
  type WeakPattern,
  type WindowNumbers,
  windowRange,
} from "@cortex/shared"
import {
  and,
  count,
  countDistinct,
  desc,
  eq,
  inArray,
  ne,
  sql,
  type SQL,
  type SQLWrapper,
} from "drizzle-orm"
import type { DbExecutor } from "../db/client"
import { attemptMistakes, attempts, problemPatterns, problems } from "../db/schema"
import { mistakesOf } from "./attempts"
import { PROBLEM_ID } from "./filters"
import { patternsOf } from "./problems"

// Stats per IMPLEMENTATION.md §7.3. `source` filters problems and therefore their attempts.
// Every function takes `today` so tests can pin the clock.

function sourceFilter(source: SourceFilter): SQL | undefined {
  return source === "all" ? undefined : eq(problems.source, source)
}

function within(column: SQLWrapper, range: DateRange | null): SQL | undefined {
  return range ? sql`${column} between ${range.from} and ${range.to}` : undefined
}

const createdOn = sql`date(${problems.createdAt}, 'localtime')`
const isSuccess = sql`${attempts.type} in ('solve', 'resolve') and ${attempts.outcome} <> 'failed'`

/** The first successful attempt of the current problem row (by date, then id). */
function firstSuccess<T>(column: "outcome" | "time_taken_min") {
  return sql<T>`(select a.${sql.raw(column)} from attempts a
    where a.problem_id = ${PROBLEM_ID} and a.type in ('solve', 'resolve') and a.outcome <> 'failed'
    order by a.date, a.id limit 1)`
}

// ── Summary ─────────────────────────────────────────────────────────────────

function countAttempts(db: DbExecutor, where: (SQL | undefined)[]): number {
  return (
    db
      .select({ n: count() })
      .from(attempts)
      .innerJoin(problems, eq(problems.id, attempts.problemId))
      .where(and(...where))
      .get()?.n ?? 0
  )
}

function windowNumbers(
  db: DbExecutor,
  range: DateRange | null,
  source: SourceFilter
): WindowNumbers {
  const bySource = sourceFilter(source)
  const attemptsInRange = [within(attempts.date, range), bySource]

  const firstSolves = db
    .select({
      outcome: firstSuccess<Outcome | null>("outcome"),
      timeTakenMin: firstSuccess<number | null>("time_taken_min"),
    })
    .from(problems)
    .where(and(within(problems.firstSolvedOn, range), bySource))
    .all()

  const byOutcome = Object.fromEntries(OUTCOMES.map((o) => [o, 0])) as Record<Outcome, number>
  for (const { outcome } of firstSolves) if (outcome) byOutcome[outcome]++
  const times = firstSolves.flatMap((s) => (s.timeTakenMin === null ? [] : [s.timeTakenMin]))

  const newLogged =
    db
      .select({ n: count() })
      .from(problems)
      .where(and(within(createdOn, range), bySource))
      .get()?.n ?? 0

  const activeDays =
    db
      .select({ n: countDistinct(attempts.date) })
      .from(attempts)
      .innerJoin(problems, eq(problems.id, attempts.problemId))
      .where(and(...attemptsInRange))
      .get()?.n ?? 0

  return {
    solved: firstSolves.length,
    newLogged,
    revisions: countAttempts(db, [...attemptsInRange, eq(attempts.type, "revision")]),
    resolves: {
      total: countAttempts(db, [...attemptsInRange, eq(attempts.type, "resolve")]),
      succeeded: countAttempts(db, [
        ...attemptsInRange,
        eq(attempts.type, "resolve"),
        ne(attempts.outcome, "failed"),
      ]),
    },
    activeDays,
    honesty: {
      ratio: firstSolves.length === 0 ? null : byOutcome.solved_alone / firstSolves.length,
      byOutcome,
    },
    avgSolveMin: times.length === 0 ? null : times.reduce((a, b) => a + b, 0) / times.length,
  }
}

/** Distinct activity dates, ascending. */
function activityDates(db: DbExecutor, source: SourceFilter): string[] {
  return db
    .selectDistinct({ date: attempts.date })
    .from(attempts)
    .innerJoin(problems, eq(problems.id, attempts.problemId))
    .where(sourceFilter(source))
    .orderBy(attempts.date)
    .all()
    .map((r) => r.date)
}

/** Consecutive active days ending today — or yesterday, since today isn't over yet. */
export function currentStreak(dates: readonly string[], today: string): number {
  const set = new Set(dates)
  let day = set.has(today) ? today : addDays(today, -1)
  let streak = 0
  while (set.has(day)) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

/** Longest run of consecutive days in ascending, distinct `dates`. */
export function longestStreak(dates: readonly string[]): number {
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const date of dates) {
    run = prev !== null && daysBetween(prev, date) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = date
  }
  return best
}

export function statsSummary(db: DbExecutor, query: StatsQuery, today: string): StatsSummary {
  const range = windowRange(query.window, today)
  const previousRange = previousWindowRange(query.window, today)
  const bySource = sourceFilter(query.source)
  const dates = activityDates(db, query.source)

  const boardCounts = { to_revise: 0, revising: 0, confident: 0 }
  const boardRows = db
    .select({ status: problems.revisionStatus, n: count() })
    .from(problems)
    .where(and(ne(problems.revisionStatus, "none"), bySource))
    .groupBy(problems.revisionStatus)
    .all()
  for (const { status, n } of boardRows) if (status !== "none") boardCounts[status] = n

  const upsolvePending =
    db
      .select({ n: count() })
      .from(problems)
      .where(and(eq(problems.contestResult, "upsolve_pending"), bySource))
      .get()?.n ?? 0

  return {
    window: query.window,
    range,
    current: windowNumbers(db, range, query.source),
    previousRange,
    previous: previousRange ? windowNumbers(db, previousRange, query.source) : null,
    currentStreak: currentStreak(dates, today),
    longestStreak: longestStreak(dates),
    boardCounts,
    upsolvePending,
  }
}

// ── Heatmap ─────────────────────────────────────────────────────────────────

export function heatmap(db: DbExecutor, query: HeatmapQuery, today: string): HeatmapResponse {
  const range: DateRange =
    query.year === undefined
      ? { from: addDays(today, -364), to: today }
      : { from: `${query.year}-01-01`, to: `${query.year}-12-31` }

  const counts = new Map(
    db
      .select({ date: attempts.date, n: count() })
      .from(attempts)
      .where(and(within(attempts.date, range), query.mode === "solves" ? isSuccess : undefined))
      .groupBy(attempts.date)
      .all()
      .map((r) => [r.date, r.n] as const)
  )

  const days: HeatmapResponse["days"] = []
  let total = 0
  for (let i = 0, n = daysBetween(range.from, range.to); i <= n; i++) {
    const date = addDays(range.from, i)
    const c = counts.get(date) ?? 0
    total += c
    days.push({ date, count: c, level: heatmapLevel(c) })
  }

  const years = db
    .selectDistinct({ year: sql<string>`substr(${attempts.date}, 1, 4)` })
    .from(attempts)
    .orderBy(desc(sql`substr(${attempts.date}, 1, 4)`))
    .all()
    .map((r) => Number(r.year))

  return { from: range.from, to: range.to, days, total, years }
}

// ── Breakdown ───────────────────────────────────────────────────────────────

function tally<K extends string>(keys: readonly K[]): Map<K, number> {
  return new Map(keys.map((k) => [k, 0]))
}

function bump<K extends string>(map: Map<K, number>, key: K): void {
  map.set(key, (map.get(key) ?? 0) + 1)
}

/** Entries in key order; `keepZero` for fixed axes (difficulty, rating buckets, source). */
function entries<K extends string>(map: Map<K, number>, keepZero: boolean): [K, number][] {
  return [...map].filter(([, n]) => keepZero || n > 0)
}

export function breakdown(db: DbExecutor, query: StatsQuery, today: string): Breakdown {
  const range = windowRange(query.window, today)
  const solved = db
    .select({
      id: problems.id,
      difficultyLabel: problems.difficultyLabel,
      rating: problems.rating,
      platform: problems.platform,
      source: problems.source,
    })
    .from(problems)
    .where(and(within(problems.firstSolvedOn, range), sourceFilter(query.source)))
    .all()
  const patterns = patternsOf(
    db,
    solved.map((p) => p.id)
  )

  const byCategory = tally<PatternCategoryId>(PATTERN_CATEGORY_IDS)
  const byPattern = tally<PatternId>(PATTERN_IDS)
  const byDifficulty = tally(DIFFICULTY_LABELS)
  const byRatingBucket = tally<RatingBucketId>(RATING_BUCKET_IDS)
  const byPlatform = tally<PlatformId>(PLATFORM_IDS)
  const bySource = tally(SOURCES)

  for (const p of solved) {
    const ids = patterns.get(p.id) ?? []
    for (const id of ids) bump(byPattern, id)
    // A problem counts once per category even with several patterns in it.
    for (const category of new Set(ids.map(categoryOfPattern))) bump(byCategory, category)
    if (p.difficultyLabel) bump(byDifficulty, p.difficultyLabel)
    if (p.rating !== null) bump(byRatingBucket, ratingBucketOf(p.rating))
    bump(byPlatform, p.platform)
    bump(bySource, p.source)
  }

  return {
    byCategory: entries(byCategory, false).map(([categoryId, count]) => ({ categoryId, count })),
    byPattern: entries(byPattern, false).map(([patternId, count]) => ({ patternId, count })),
    byDifficulty: entries(byDifficulty, true).map(([label, count]) => ({ label, count })),
    byRatingBucket: entries(byRatingBucket, true).map(([bucket, count]) => ({ bucket, count })),
    byPlatform: entries(byPlatform, false).map(([platform, count]) => ({ platform, count })),
    bySource: entries(bySource, true).map(([source, count]) => ({ source, count })),
  }
}

// ── Mistakes, weak patterns, recent ─────────────────────────────────────────

const TOP_MISTAKES = 5

export function topMistakes(db: DbExecutor, query: StatsQuery, today: string): MistakeStat[] {
  const range = windowRange(query.window, today)
  const rows = db
    .select({
      mistakeId: attemptMistakes.mistakeId,
      count: count(),
      lastOn: sql<string>`max(${attempts.date})`,
    })
    .from(attemptMistakes)
    .innerJoin(attempts, eq(attempts.id, attemptMistakes.attemptId))
    .innerJoin(problems, eq(problems.id, attempts.problemId))
    .where(and(within(attempts.date, range), sourceFilter(query.source)))
    .groupBy(attemptMistakes.mistakeId)
    .orderBy(desc(count()), desc(sql`max(${attempts.date})`), attemptMistakes.mistakeId)
    .all()

  const top: MistakeStat[] = rows.slice(0, TOP_MISTAKES)
  const rest = rows.slice(TOP_MISTAKES)
  if (rest.length > 0) {
    top.push({
      mistakeId: OTHER_MISTAKES,
      count: rest.reduce((n, r) => n + r.count, 0),
      lastOn: rest.reduce((d, r) => (r.lastOn > d ? r.lastOn : d), ""),
    })
  }
  return top
}

const WEAK_MIN_ATTEMPTS = 3
const WEAK_LIMIT = 8

/** All time: patterns whose solve/re-solve attempts most often failed or needed help. */
export function weakPatterns(db: DbExecutor): WeakPattern[] {
  const rows = db
    .select({
      patternId: problemPatterns.patternId,
      attempts: count(),
      struggles: sql<number>`sum(case when ${attempts.outcome} <> 'solved_alone' then 1 else 0 end)`,
    })
    .from(problemPatterns)
    .innerJoin(attempts, eq(attempts.problemId, problemPatterns.problemId))
    .where(inArray(attempts.type, ["solve", "resolve"]))
    .groupBy(problemPatterns.patternId)
    .all()

  return rows
    .filter((r) => r.attempts >= WEAK_MIN_ATTEMPTS && r.struggles > 0)
    .map((r) => ({
      patternId: r.patternId,
      attempts: r.attempts,
      struggleRate: r.struggles / r.attempts,
    }))
    .sort((a, b) => b.struggleRate - a.struggleRate || b.attempts - a.attempts)
    .slice(0, WEAK_LIMIT)
}

export function recentAttempts(db: DbExecutor, limit: number): RecentAttempt[] {
  const rows = db
    .select({
      attempt: attempts,
      problem: { id: problems.id, title: problems.title, platform: problems.platform },
    })
    .from(attempts)
    .innerJoin(problems, eq(problems.id, attempts.problemId))
    .orderBy(desc(attempts.date), desc(attempts.id))
    .limit(limit)
    .all()
  const mistakes = mistakesOf(
    db,
    rows.map((r) => r.attempt.id)
  )
  return rows.map(({ attempt, problem }) => ({
    ...attempt,
    mistakes: mistakes.get(attempt.id) ?? [],
    problem,
  }))
}
