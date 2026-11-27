import type {
  AttemptType,
  BoardColumn,
  ContestResult,
  DifficultyLabel,
  MistakeId,
  Outcome,
  PatternId,
  PlatformId,
} from "@cortex/shared"

// Seed data is written relative to today ("days ago") so the dashboard always looks alive.

export interface SeedAttempt {
  ago: number
  type: AttemptType
  outcome: Outcome | null
  min: number | null
  mistakes: MistakeId[]
  notes: string
}

export interface SeedSolution {
  title: string
  time: string
  space: string
  body: string
}

export interface SeedProblem {
  title: string
  url: string
  platform: PlatformId
  externalId?: string
  difficulty?: DifficultyLabel
  rating?: number
  patterns: PatternId[]
  tags: string[]
  keyInsight: string
  notes?: string
  starred?: boolean
  board?: BoardColumn
  /** Days ago the problem was logged when it has no attempts. */
  loggedAgo?: number
  contest?: { key: string; result: ContestResult }
  solutions: SeedSolution[]
  attempts: SeedAttempt[]
}

export interface SeedContest {
  key: string
  platform: PlatformId
  name: string
  url: string
  ago: number
  rank: number
  ratingBefore: number
  ratingAfter: number
  problemsTotal: number
  notes: string
}

export interface SeedTodo {
  text: string
  done?: { ago: number }
  /** Title of a seeded problem to link. */
  problem?: string
}

type Extra = Partial<Pick<SeedAttempt, "mistakes" | "notes">>

export function solve(ago: number, outcome: Outcome, min: number, extra: Extra = {}): SeedAttempt {
  return { ago, type: "solve", outcome, min, mistakes: [], notes: "", ...extra }
}

export function resolve(
  ago: number,
  outcome: Outcome,
  min: number,
  extra: Extra = {}
): SeedAttempt {
  return { ago, type: "resolve", outcome, min, mistakes: [], notes: "", ...extra }
}

export function rev(ago: number, notes = ""): SeedAttempt {
  return { ago, type: "revision", outcome: null, min: null, mistakes: [], notes }
}

const FENCE = "```"

/** Markdown body: explanation followed by a fenced C++ block. */
export function cpp(explanation: string, code: string): string {
  return `${explanation.trim()}\n\n${FENCE}cpp\n${code.trim()}\n${FENCE}\n`
}
