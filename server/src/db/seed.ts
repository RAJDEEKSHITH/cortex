import { addDays, BOARD_COLUMNS, isSuccessOutcome, parseDateStr, todayLocal } from "@cortex/shared"
import { count, eq } from "drizzle-orm"
import { env } from "../env"
import { isMainModule } from "../lib/is-main"
import { logger } from "../lib/logger"
import { recomputeProblemDerived } from "../services/problems"
import { clearAllData } from "../services/backup-json"
import { rebuildSearchIndex } from "../services/search"
import { openDb, type Tx } from "./client"
import { runMigrations } from "./migrate"
import {
  attemptMistakes,
  attempts,
  contests,
  problemPatterns,
  problems,
  problemTags,
  solutions,
  todos,
} from "./schema"
import { SEED_CONTEST_PROBLEMS, SEED_CONTESTS } from "./seed-data/contests"
import { SEED_PRACTICE_ADVANCED } from "./seed-data/practice-advanced"
import { SEED_PRACTICE_CORE } from "./seed-data/practice-core"
import { SEED_TODOS } from "./seed-data/todos"
import { rev, type SeedAttempt, type SeedProblem } from "./seed-data/types"

// `pnpm db:seed` — sample data relative to today. Refuses to touch a database that already has
// problems; `--force` wipes all tables first (dev only).

const today = todayLocal()
const dateAgo = (ago: number) => addDays(today, -ago)

function isoAt(ago: number, hour: number, minute = 0): string {
  const d = parseDateStr(dateAgo(ago))
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** Small deterministic PRNG so every seed produces the same data. */
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function chronological(list: SeedAttempt[]): SeedAttempt[] {
  return [...list].sort((a, b) => b.ago - a.ago)
}

/** Same rules the API enforces: `solve` until solved, `resolve` after. */
function assertAttemptOrder(p: SeedProblem): void {
  let solved = false
  for (const a of chronological(p.attempts)) {
    if (a.type === "solve" && solved) throw new Error(`${p.title}: solve after it was solved`)
    if (a.type === "resolve" && !solved) throw new Error(`${p.title}: resolve before solved`)
    if (a.type !== "revision" && isSuccessOutcome(a.outcome)) solved = true
  }
}

function firstSuccessAgo(p: SeedProblem): number | null {
  const first = chronological(p.attempts).find(
    (a) => a.type !== "revision" && isSuccessOutcome(a.outcome)
  )
  return first ? first.ago : null
}

/**
 * Extra revisions so the heatmap looks lived-in: every day of a two-week streak 59–71 days ago,
 * then ~25% of other days older than two weeks (the last two weeks are hand-written, so the
 * current streak stays exactly as authored).
 */
function addFillerRevisions(list: SeedProblem[]): void {
  const random = mulberry32(42)
  for (let ago = 150; ago >= 15; ago--) {
    const busy = ago >= 59 && ago <= 71
    if (!busy && random() > 0.25) continue
    const candidates = list.filter((p) => {
      const solvedAgo = firstSuccessAgo(p)
      return solvedAgo !== null && solvedAgo > ago
    })
    const pick = candidates[Math.floor(random() * candidates.length)]
    if (pick) pick.attempts.push(rev(ago))
  }
}

/** Days ago the problem was logged: its first attempt, contest day, or `loggedAgo`. */
function createdAgoOf(p: SeedProblem): number {
  const contestAgo = SEED_CONTESTS.find((c) => c.key === p.contest?.key)?.ago
  return Math.max(...p.attempts.map((a) => a.ago), contestAgo ?? p.loggedAgo ?? 0)
}

function insertProblem(tx: Tx, p: SeedProblem, contestIds: Map<string, number>): number {
  const ordered = chronological(p.attempts)
  const createdAt = isoAt(createdAgoOf(p), 19)

  const row = tx
    .insert(problems)
    .values({
      title: p.title,
      url: p.url,
      platform: p.platform,
      externalId: p.externalId ?? null,
      difficultyLabel: p.difficulty ?? null,
      rating: p.rating ?? null,
      source: p.contest ? "contest" : "practice",
      contestId: p.contest ? (contestIds.get(p.contest.key) ?? null) : null,
      contestResult: p.contest?.result ?? null,
      keyInsight: p.keyInsight,
      notesMd: p.notes ?? "",
      isStarred: p.starred ?? false,
      createdAt,
      updatedAt: createdAt,
    })
    .returning({ id: problems.id })
    .get()

  if (p.patterns.length > 0) {
    tx.insert(problemPatterns)
      .values(p.patterns.map((patternId) => ({ problemId: row.id, patternId })))
      .run()
  }
  if (p.tags.length > 0) {
    tx.insert(problemTags)
      .values(p.tags.map((tag) => ({ problemId: row.id, tag })))
      .run()
  }
  p.solutions.forEach((s, position) => {
    tx.insert(solutions)
      .values({
        problemId: row.id,
        title: s.title,
        timeComplexity: s.time,
        spaceComplexity: s.space,
        bodyMd: s.body,
        position,
        createdAt,
        updatedAt: createdAt,
      })
      .run()
  })
  ordered.forEach((a, i) => {
    const attempt = tx
      .insert(attempts)
      .values({
        problemId: row.id,
        type: a.type,
        outcome: a.outcome,
        date: dateAgo(a.ago),
        timeTakenMin: a.min,
        notes: a.notes,
        createdAt: isoAt(a.ago, 20, i % 60),
      })
      .returning({ id: attempts.id })
      .get()
    if (a.mistakes.length > 0) {
      tx.insert(attemptMistakes)
        .values(a.mistakes.map((mistakeId) => ({ attemptId: attempt.id, mistakeId })))
        .run()
    }
  })

  recomputeProblemDerived(tx, row.id)
  return row.id
}

function placeOnBoard(tx: Tx, list: SeedProblem[], ids: Map<SeedProblem, number>): void {
  for (const column of BOARD_COLUMNS) {
    list
      .filter((p) => p.board === column)
      .forEach((p, position) => {
        const id = ids.get(p)
        if (id === undefined) return
        const lastAgo = Math.min(...p.attempts.map((a) => a.ago), 30)
        tx.update(problems)
          .set({
            revisionStatus: column,
            boardPosition: position,
            revisionStatusChangedAt: isoAt(lastAgo, 21),
          })
          .where(eq(problems.id, id))
          .run()
      })
  }
}

function insertTodos(tx: Tx, list: SeedProblem[], ids: Map<SeedProblem, number>): void {
  SEED_TODOS.forEach((t, position) => {
    const linked = t.problem ? list.find((p) => p.title === t.problem) : undefined
    const createdAt = isoAt(t.done ? t.done.ago + 4 : 1, 9)
    tx.insert(todos)
      .values({
        text: t.text,
        done: t.done !== undefined,
        doneAt: t.done ? isoAt(t.done.ago, 22) : null,
        position,
        problemId: linked ? (ids.get(linked) ?? null) : null,
        createdAt,
        updatedAt: createdAt,
      })
      .run()
  })
}

/** The sample data, into empty tables (`pnpm db:seed`, and tests that want a realistic DB). */
export function insertSeedData(tx: Tx): { problems: number; attempts: number } {
  // Copies: the filler revisions are pushed onto these attempt lists.
  const all = [...SEED_PRACTICE_CORE, ...SEED_PRACTICE_ADVANCED, ...SEED_CONTEST_PROBLEMS].map(
    (p) => ({ ...p, attempts: [...p.attempts] })
  )
  all.forEach(assertAttemptOrder)
  addFillerRevisions(all)

  const contestIds = new Map<string, number>()
  for (const c of SEED_CONTESTS) {
    const createdAt = isoAt(c.ago, 23)
    const row = tx
      .insert(contests)
      .values({
        platform: c.platform,
        name: c.name,
        url: c.url,
        date: dateAgo(c.ago),
        isRated: true,
        rank: c.rank,
        ratingBefore: c.ratingBefore,
        ratingAfter: c.ratingAfter,
        problemsTotal: c.problemsTotal,
        notesMd: c.notes,
        createdAt,
        updatedAt: createdAt,
      })
      .returning({ id: contests.id })
      .get()
    contestIds.set(c.key, row.id)
  }

  // Insert in the order the problems were logged so ids follow time.
  const byCreation = [...all].sort((a, b) => createdAgoOf(b) - createdAgoOf(a))
  const ids = new Map<SeedProblem, number>()
  for (const p of byCreation) ids.set(p, insertProblem(tx, p, contestIds))

  placeOnBoard(tx, all, ids)
  insertTodos(tx, all, ids)
  rebuildSearchIndex(tx)

  return { problems: all.length, attempts: all.reduce((n, p) => n + p.attempts.length, 0) }
}

function main(): void {
  const force = process.argv.includes("--force")
  const { sqlite, db } = openDb(env.dbPath)
  runMigrations(db)

  const existing = db.select({ n: count() }).from(problems).get()?.n ?? 0
  if (existing > 0 && !force) {
    logger.error(
      `Refusing to seed: ${env.dbPath} already has ${existing} problems. ` +
        "Run `pnpm db:seed --force` to wipe it and seed anyway."
    )
    sqlite.close()
    process.exit(1)
  }

  const seeded = db.transaction((tx) => {
    if (force) clearAllData(tx)
    return insertSeedData(tx)
  })

  logger.info(
    `Seeded ${seeded.problems} problems, ${seeded.attempts} attempts, ${SEED_CONTESTS.length} ` +
      `contests, ${SEED_TODOS.length} todos into ${env.dbPath}`
  )
  sqlite.close()
}

// Only when run as a script — tests import insertSeedData without touching the real database.
if (isMainModule(import.meta.url)) main()
