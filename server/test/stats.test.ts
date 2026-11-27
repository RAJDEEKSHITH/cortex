import {
  addDays,
  type AttemptType,
  type MistakeId,
  type Outcome,
  parseDateStr,
  type PatternId,
  type Source,
} from "@cortex/shared"
import { beforeEach, describe, expect, it } from "vitest"
import type { Db } from "../src/db/client"
import { attemptMistakes, attempts, problemPatterns, problems } from "../src/db/schema"
import { recomputeProblemDerived } from "../src/services/problems"
import {
  breakdown,
  currentStreak,
  heatmap,
  longestStreak,
  statsSummary,
  topMistakes,
  weakPatterns,
} from "../src/services/stats"
import { createTestDb } from "./test-db"

const TODAY = "2026-03-10"
const ago = (days: number) => addDays(TODAY, -days)

interface TestAttempt {
  ago: number
  type?: AttemptType
  outcome?: Outcome | null
  time?: number
  mistakes?: MistakeId[]
}

interface TestProblem {
  source?: Source
  createdAgo?: number
  difficulty?: "easy" | "medium" | "hard"
  rating?: number
  patterns?: PatternId[]
  attempts: TestAttempt[]
}

let db: Db

/** Inserts a problem and its attempts (in the given order) and recomputes derived fields. */
function add(p: TestProblem): number {
  const created = parseDateStr(ago(p.createdAgo ?? Math.max(0, ...p.attempts.map((a) => a.ago))))
  created.setHours(12)
  const { id } = db
    .insert(problems)
    .values({
      title: "p",
      platform: p.rating ? "codeforces" : "leetcode",
      source: p.source ?? "practice",
      difficultyLabel: p.difficulty ?? null,
      rating: p.rating ?? null,
      createdAt: created.toISOString(),
    })
    .returning({ id: problems.id })
    .get()
  for (const patternId of p.patterns ?? []) {
    db.insert(problemPatterns).values({ problemId: id, patternId }).run()
  }
  for (const a of p.attempts) {
    const type = a.type ?? "solve"
    const row = db
      .insert(attempts)
      .values({
        problemId: id,
        type,
        outcome: type === "revision" ? null : (a.outcome ?? "solved_alone"),
        date: ago(a.ago),
        timeTakenMin: a.time ?? null,
      })
      .returning({ id: attempts.id })
      .get()
    for (const mistakeId of a.mistakes ?? []) {
      db.insert(attemptMistakes).values({ attemptId: row.id, mistakeId }).run()
    }
  }
  recomputeProblemDerived(db, id)
  return id
}

const summary = (window: "today" | "7d" | "30d" | "all", source: "all" | Source = "all") =>
  statsSummary(db, { window, source }, TODAY)

beforeEach(() => {
  db = createTestDb()
})

describe("window boundaries", () => {
  it("counts solves inclusive of today and the window's first day", () => {
    add({ attempts: [{ ago: 0 }] })
    add({ attempts: [{ ago: 6 }] }) // first day of 7d
    add({ attempts: [{ ago: 7 }] }) // just outside 7d
    add({ attempts: [{ ago: 29 }] }) // first day of 30d

    expect(summary("today").current.solved).toBe(1)
    expect(summary("7d").current.solved).toBe(2)
    expect(summary("30d").current.solved).toBe(4)
    expect(summary("all").current.solved).toBe(4)
  })

  it("returns the previous equal-length window for deltas, none for all", () => {
    add({ attempts: [{ ago: 1 }] })
    add({ attempts: [{ ago: 7 }] })
    add({ attempts: [{ ago: 13 }] })
    add({ attempts: [{ ago: 14 }] })

    const s = summary("7d")
    expect(s.range).toEqual({ from: ago(6), to: TODAY })
    expect(s.previousRange).toEqual({ from: ago(13), to: ago(7) })
    expect(s.current.solved).toBe(1)
    expect(s.previous?.solved).toBe(2)
    expect(summary("all").previous).toBeNull()
  })

  it("counts revisions, re-solves, active days and new problems in range", () => {
    add({
      createdAgo: 20,
      attempts: [
        { ago: 20 },
        { ago: 3, type: "revision" },
        { ago: 2, type: "resolve", outcome: "failed" },
        { ago: 2, type: "resolve", outcome: "solved_alone" },
      ],
    })
    add({ attempts: [{ ago: 1, outcome: "failed" }] })

    const c = summary("7d").current
    expect(c.revisions).toBe(1)
    expect(c.resolves).toEqual({ total: 2, succeeded: 1 })
    expect(c.activeDays).toBe(3)
    expect(c.newLogged).toBe(1)
    expect(c.solved).toBe(0)
  })
})

describe("streaks", () => {
  it("counts back from today when there is activity today", () => {
    add({ attempts: [{ ago: 3 }, { ago: 2, type: "revision" }, { ago: 1, type: "revision" }] })
    add({ attempts: [{ ago: 0 }] })
    expect(summary("7d").currentStreak).toBe(4)
  })

  it("keeps the streak alive from yesterday when today has no activity yet", () => {
    add({ attempts: [{ ago: 2 }, { ago: 1, type: "revision" }] })
    expect(summary("7d").currentStreak).toBe(2)
  })

  it("is broken by a missed day", () => {
    add({ attempts: [{ ago: 3 }, { ago: 2, type: "revision" }] })
    expect(summary("7d").currentStreak).toBe(0)
  })

  it("finds the longest run over all time, across month boundaries", () => {
    expect(longestStreak(["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-03"])).toBe(3)
    expect(longestStreak([])).toBe(0)
    expect(currentStreak(["2026-03-08", "2026-03-09"], TODAY)).toBe(2)

    add({ attempts: [{ ago: 40 }, { ago: 39, type: "revision" }, { ago: 38, type: "revision" }] })
    add({ attempts: [{ ago: 0 }] })
    const s = summary("all")
    expect(s.longestStreak).toBe(3)
    expect(s.currentStreak).toBe(1)
  })
})

describe("honesty ratio", () => {
  it("uses the first successful attempt of problems first solved in range", () => {
    add({ attempts: [{ ago: 2, time: 30 }] }) // alone
    add({
      attempts: [
        { ago: 3, outcome: "failed", time: 90 },
        { ago: 1, outcome: "needed_hint", time: 40 },
      ],
    })
    add({ attempts: [{ ago: 1 }, { ago: 0, type: "resolve", outcome: "read_editorial" }] }) // alone
    add({ attempts: [{ ago: 1, outcome: "failed" }] }) // unsolved: ignored

    const { honesty, avgSolveMin, solved } = summary("7d").current
    expect(solved).toBe(3)
    expect(honesty.ratio).toBeCloseTo(2 / 3)
    expect(honesty.byOutcome).toEqual({
      solved_alone: 2,
      needed_hint: 1,
      read_editorial: 0,
      failed: 0,
    })
    // Successful first solves only, nulls ignored: (30 + 40) / 2.
    expect(avgSolveMin).toBe(35)
  })

  it("is null when nothing was solved", () => {
    expect(summary("7d").current.honesty.ratio).toBeNull()
  })
})

describe("source filter", () => {
  it("restricts problems and their attempts", () => {
    add({ source: "contest", attempts: [{ ago: 1 }, { ago: 0, type: "revision" }] })
    add({ source: "practice", attempts: [{ ago: 2 }] })

    expect(summary("7d", "contest").current).toMatchObject({
      solved: 1,
      revisions: 1,
      activeDays: 2,
    })
    expect(summary("7d", "practice").current).toMatchObject({
      solved: 1,
      revisions: 0,
      activeDays: 1,
    })
    expect(summary("7d").current.solved).toBe(2)
    expect(summary("7d", "practice").currentStreak).toBe(0)
  })
})

describe("heatmap", () => {
  it("covers the last 365 days ending today with GitHub levels", () => {
    add({
      attempts: [
        { ago: 0 },
        ...Array.from({ length: 5 }, () => ({ ago: 0, type: "revision" as const })),
      ],
    })
    add({ attempts: [{ ago: 1 }, { ago: 1, type: "revision" }, { ago: 1, type: "revision" }] })
    add({ attempts: [{ ago: 364 }] })
    add({ attempts: [{ ago: 365 }] }) // outside

    const h = heatmap(db, { mode: "all" }, TODAY)
    expect(h.from).toBe(ago(364))
    expect(h.to).toBe(TODAY)
    expect(h.days).toHaveLength(365)
    expect(h.days.at(-1)).toEqual({ date: TODAY, count: 6, level: 4 })
    expect(h.days.at(-2)).toEqual({ date: ago(1), count: 3, level: 2 })
    expect(h.days[0]).toEqual({ date: ago(364), count: 1, level: 1 })
    expect(h.total).toBe(10)
    expect(h.years).toEqual([2026, 2025])
  })

  it("counts only successful solves in solves mode, and spans a whole year", () => {
    add({ attempts: [{ ago: 2, outcome: "failed" }, { ago: 1 }, { ago: 0, type: "revision" }] })
    const h = heatmap(db, { mode: "solves", year: 2026 }, TODAY)
    expect(h.from).toBe("2026-01-01")
    expect(h.to).toBe("2026-12-31")
    expect(h.days).toHaveLength(365)
    expect(h.total).toBe(1)
  })
})

describe("breakdown, mistakes, weak patterns", () => {
  it("breaks down problems first solved in range", () => {
    add({
      difficulty: "easy",
      patterns: ["dp/1d", "dp/knapsack-01", "graphs/bfs"],
      attempts: [{ ago: 1 }],
    })
    add({ rating: 1450, patterns: ["dp/1d"], attempts: [{ ago: 2 }] })
    add({ difficulty: "hard", attempts: [{ ago: 40 }] }) // outside 7d

    const b = breakdown(db, { window: "7d", source: "all" }, TODAY)
    expect(b.byCategory).toEqual([
      { categoryId: "graphs", count: 1 },
      { categoryId: "dp", count: 2 },
    ])
    expect(b.byPattern.find((p) => p.patternId === "dp/1d")?.count).toBe(2)
    expect(b.byDifficulty).toEqual([
      { label: "easy", count: 1 },
      { label: "medium", count: 0 },
      { label: "hard", count: 0 },
    ])
    expect(b.byRatingBucket.find((r) => r.bucket === "1400")?.count).toBe(1)
    expect(b.bySource).toEqual([
      { source: "practice", count: 2 },
      { source: "contest", count: 0 },
    ])
  })

  it("ranks the top 5 mistakes and folds the rest into other", () => {
    const ids: MistakeId[] = [
      "tle",
      "overflow",
      "off-by-one",
      "wrong-ds",
      "dp-state",
      "mle",
      "modulo",
    ]
    add({
      attempts: [
        { ago: 5, outcome: "failed", mistakes: ids },
        { ago: 3, outcome: "failed", mistakes: ["tle", "overflow"] },
        { ago: 1, outcome: "needed_hint", mistakes: ["tle"] },
      ],
    })
    const m = topMistakes(db, { window: "7d", source: "all" }, TODAY)
    expect(m).toHaveLength(6)
    expect(m[0]).toEqual({ mistakeId: "tle", count: 3, lastOn: ago(1) })
    expect(m[1]).toEqual({ mistakeId: "overflow", count: 2, lastOn: ago(3) })
    expect(m[5]).toEqual({ mistakeId: "other", count: 2, lastOn: ago(5) })
  })

  it("needs 3 coded attempts and ranks by struggle rate", () => {
    add({
      patterns: ["graphs/dsu"],
      attempts: [
        { ago: 9, outcome: "failed" },
        { ago: 8, outcome: "read_editorial" },
        { ago: 2, type: "revision" },
        { ago: 1, type: "resolve", outcome: "solved_alone" },
      ],
    })
    add({
      patterns: ["dp/1d"],
      attempts: [
        { ago: 5, outcome: "failed" },
        { ago: 4, outcome: "needed_hint" },
      ],
    })

    expect(weakPatterns(db)).toEqual([
      { patternId: "graphs/dsu", attempts: 3, struggleRate: 2 / 3 },
    ])
  })
})
