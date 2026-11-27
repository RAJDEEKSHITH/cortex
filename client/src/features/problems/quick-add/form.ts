import {
  PLATFORM_BY_ID,
  problemCreateInputSchema,
  RATING_MAX,
  RATING_MIN,
  todayLocal,
  type ContestResult,
  type DifficultyLabel,
  type MistakeId,
  type Outcome,
  type PatternId,
  type PlatformId,
  type ProblemCreateData,
  type Source,
} from "@cortex/shared"

/** Raw form state; numbers stay strings until `parseQuickAdd`. */
export interface QuickAddForm {
  url: string
  platform: PlatformId
  externalId: string
  title: string
  /** True while the title is the one guessed from the link (a new link may replace it). */
  titleGuessed: boolean
  difficultyLabel: DifficultyLabel | null
  rating: string
  patterns: PatternId[]
  tags: string[]
  source: Source
  contestId: number | null
  contestResult: ContestResult
  /** "I solved it" section; false = "Just save to list (not attempted yet)". */
  attempted: boolean
  outcome: Outcome | null
  date: string
  timeTakenMin: string
  mistakes: MistakeId[]
  note: string
  addToRevision: boolean
}

export type QuickAddField = keyof QuickAddForm
export type FieldErrors = Partial<Record<QuickAddField, string>>

export function initialQuickAdd(): QuickAddForm {
  return {
    url: "",
    platform: "leetcode",
    externalId: "",
    title: "",
    titleGuessed: false,
    difficultyLabel: null,
    rating: "",
    patterns: [],
    tags: [],
    source: "practice",
    contestId: null,
    contestResult: "in_contest",
    attempted: true,
    outcome: null,
    date: todayLocal(),
    timeTakenMin: "",
    mistakes: [],
    note: "",
    addToRevision: false,
  }
}

function toNumber(text: string): number | null {
  const trimmed = text.trim()
  return trimmed === "" ? null : Number(trimmed)
}

/** Zod issue path → the form field that shows it. */
function fieldOf(path: readonly PropertyKey[]): QuickAddField {
  const [head, sub] = path
  if (head === "initialAttempt") {
    if (sub === "date" || sub === "outcome" || sub === "mistakes") return sub
    if (sub === "timeTakenMin") return "timeTakenMin"
    return "note"
  }
  if (typeof head === "string" && head in initialQuickAdd()) return head as QuickAddField
  return "title"
}

// zod's generic messages ("expected number, received NaN") replaced where a number input is involved.
const FRIENDLY: Partial<Record<QuickAddField, string>> = {
  outcome: "Pick how it went",
  rating: `Rating is a whole number from ${RATING_MIN} to ${RATING_MAX}`,
  timeTakenMin: "Minutes, from 1 to 1440",
}

export type ParseResult = { ok: true; data: ProblemCreateData } | { ok: false; errors: FieldErrors }

/** Builds the create payload and validates it with the shared schema (same rules as the server). */
export function parseQuickAdd(form: QuickAddForm): ParseResult {
  const byRating = PLATFORM_BY_ID[form.platform].difficultyKind === "rating"
  const isContest = form.source === "contest"
  const parsed = problemCreateInputSchema.safeParse({
    title: form.title,
    url: form.url,
    platform: form.platform,
    externalId: form.externalId,
    difficultyLabel: byRating ? null : form.difficultyLabel,
    rating: byRating ? toNumber(form.rating) : null,
    source: form.source,
    contestId: isContest ? form.contestId : null,
    contestResult: isContest ? form.contestResult : null,
    revisionStatus: form.addToRevision ? "to_revise" : "none",
    patterns: form.patterns,
    tags: form.tags,
    initialAttempt: form.attempted
      ? {
          outcome: form.outcome ?? undefined,
          date: form.date,
          timeTakenMin: toNumber(form.timeTakenMin),
          notes: form.note,
          mistakes: form.mistakes,
        }
      : undefined,
  })
  if (parsed.success) return { ok: true, data: parsed.data }

  const errors: FieldErrors = {}
  for (const issue of parsed.error.issues) {
    const field = fieldOf(issue.path)
    errors[field] ??= FRIENDLY[field] ?? issue.message
  }
  if (form.attempted && form.date > todayLocal()) errors.date = "The date can't be in the future"
  return { ok: false, errors }
}
