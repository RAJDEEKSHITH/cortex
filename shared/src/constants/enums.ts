export const ATTEMPT_TYPES = ["solve", "revision", "resolve"] as const
export type AttemptType = (typeof ATTEMPT_TYPES)[number]

export const ATTEMPT_TYPE_LABELS: Record<AttemptType, string> = {
  solve: "Solve",
  revision: "Revision",
  resolve: "Re-solve",
}

/** Attempt types that carry an outcome (a revision is reading only, no coding). */
export const CODED_ATTEMPT_TYPES = ["solve", "resolve"] as const satisfies readonly AttemptType[]

export const OUTCOMES = ["solved_alone", "needed_hint", "read_editorial", "failed"] as const
export type Outcome = (typeof OUTCOMES)[number]

export const OUTCOME_LABELS: Record<Outcome, string> = {
  solved_alone: "Solved alone",
  needed_hint: "Needed hint",
  read_editorial: "Read editorial",
  failed: "Failed",
}

/** Outcomes that count as "solved" (everything except failed). */
export const SUCCESS_OUTCOMES = [
  "solved_alone",
  "needed_hint",
  "read_editorial",
] as const satisfies readonly Outcome[]

export function isSuccessOutcome(outcome: Outcome | null | undefined): boolean {
  return outcome != null && outcome !== "failed"
}

export const REVISION_STATUSES = ["none", "to_revise", "revising", "confident"] as const
export type RevisionStatus = (typeof REVISION_STATUSES)[number]

export const REVISION_STATUS_LABELS: Record<RevisionStatus, string> = {
  none: "—",
  to_revise: "To Revise",
  revising: "Revising",
  confident: "Confident",
}

/** The revision board columns, left to right. */
export const BOARD_COLUMNS = [
  "to_revise",
  "revising",
  "confident",
] as const satisfies readonly RevisionStatus[]
export type BoardColumn = (typeof BOARD_COLUMNS)[number]

export const SOURCES = ["practice", "contest"] as const
export type Source = (typeof SOURCES)[number]

export const SOURCE_LABELS: Record<Source, string> = {
  practice: "Practice",
  contest: "Contest",
}

/** Stats/dashboard source filter: a source or both. */
export const SOURCE_FILTERS = ["all", ...SOURCES] as const
export type SourceFilter = (typeof SOURCE_FILTERS)[number]

export const CONTEST_RESULTS = ["in_contest", "upsolve_pending", "upsolved"] as const
export type ContestResult = (typeof CONTEST_RESULTS)[number]

export const CONTEST_RESULT_LABELS: Record<ContestResult, string> = {
  in_contest: "In contest",
  upsolve_pending: "Upsolve pending",
  upsolved: "Upsolved",
}

export const DIFFICULTY_LABELS = ["easy", "medium", "hard"] as const
export type DifficultyLabel = (typeof DIFFICULTY_LABELS)[number]

export const DIFFICULTY_LABEL_NAMES: Record<DifficultyLabel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
}

export const RATING_MIN = 800
export const RATING_MAX = 4000

export interface RatingBucket {
  id: string
  label: string
  /** Inclusive lower bound (null = open). */
  min: number | null
  /** Inclusive upper bound (null = open). */
  max: number | null
}

// prettier-ignore
export const RATING_BUCKETS = [
  { id: "lt1000", label: "<1000", min: null, max: 999 },
  { id: "1000", label: "1000–1199", min: 1000, max: 1199 },
  { id: "1200", label: "1200–1399", min: 1200, max: 1399 },
  { id: "1400", label: "1400–1599", min: 1400, max: 1599 },
  { id: "1600", label: "1600–1799", min: 1600, max: 1799 },
  { id: "1800", label: "1800–1999", min: 1800, max: 1999 },
  { id: "2000", label: "2000–2199", min: 2000, max: 2199 },
  { id: "2200", label: "2200–2399", min: 2200, max: 2399 },
  { id: "2400plus", label: "2400+", min: 2400, max: null },
] as const satisfies readonly RatingBucket[]

export type RatingBucketId = (typeof RATING_BUCKETS)[number]["id"]
export const RATING_BUCKET_IDS = RATING_BUCKETS.map((b) => b.id) as [
  RatingBucketId,
  ...RatingBucketId[],
]

export function ratingBucketOf(rating: number): RatingBucketId {
  const bucket = RATING_BUCKETS.find(
    (b) => (b.min === null || rating >= b.min) && (b.max === null || rating <= b.max)
  )
  // Buckets cover every integer, so this only happens for NaN.
  return bucket?.id ?? "lt1000"
}
