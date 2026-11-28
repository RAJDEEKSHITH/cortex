import {
  contestCreateInputSchema,
  todayLocal,
  type Contest,
  type ContestCreateData,
  type PlatformId,
} from "@cortex/shared"

/** Raw form state; numbers stay strings until `parseContestForm`. */
export interface ContestForm {
  platform: PlatformId
  name: string
  url: string
  date: string
  isRated: boolean
  rank: string
  ratingBefore: string
  ratingAfter: string
  problemsTotal: string
}

export type ContestField = keyof ContestForm
export type ContestFieldErrors = Partial<Record<ContestField, string>>

const numText = (value: number | null) => (value === null ? "" : String(value))

export function contestFormFrom(contest?: Contest): ContestForm {
  if (!contest) {
    return {
      platform: "codeforces",
      name: "",
      url: "",
      date: todayLocal(),
      isRated: true,
      rank: "",
      ratingBefore: "",
      ratingAfter: "",
      problemsTotal: "",
    }
  }
  return {
    platform: contest.platform,
    name: contest.name,
    url: contest.url ?? "",
    date: contest.date,
    isRated: contest.isRated,
    rank: numText(contest.rank),
    ratingBefore: numText(contest.ratingBefore),
    ratingAfter: numText(contest.ratingAfter),
    problemsTotal: numText(contest.problemsTotal),
  }
}

function toNumber(text: string): number | null {
  const trimmed = text.trim()
  return trimmed === "" ? null : Number(trimmed)
}

const FIELDS = new Set<PropertyKey>(Object.keys(contestFormFrom()))

function isField(key: PropertyKey | undefined): key is ContestField {
  return key !== undefined && FIELDS.has(key)
}

// zod's generic number messages replaced with what the inputs expect.
const FRIENDLY: Partial<Record<ContestField, string>> = {
  rank: "Rank is a whole number from 1",
  ratingBefore: "Rating is a whole number from 0 to 5000",
  ratingAfter: "Rating is a whole number from 0 to 5000",
  problemsTotal: "From 1 to 50 problems",
  date: "Pick the contest date",
}

export type ContestParseResult =
  { ok: true; data: Omit<ContestCreateData, "notesMd"> } | { ok: false; errors: ContestFieldErrors }

/** Validates with the shared create schema (the edit dialog sends every field as a patch). */
export function parseContestForm(form: ContestForm): ContestParseResult {
  const parsed = contestCreateInputSchema.omit({ notesMd: true }).safeParse({
    platform: form.platform,
    name: form.name,
    url: form.url,
    date: form.date,
    isRated: form.isRated,
    rank: toNumber(form.rank),
    // An unrated contest has no rating change to record.
    ratingBefore: form.isRated ? toNumber(form.ratingBefore) : null,
    ratingAfter: form.isRated ? toNumber(form.ratingAfter) : null,
    problemsTotal: toNumber(form.problemsTotal),
  })
  const errors: ContestFieldErrors = {}
  if (form.date > todayLocal()) errors.date = "The date can't be in the future"
  if (parsed.success && !errors.date) return { ok: true, data: parsed.data }

  for (const issue of parsed.error?.issues ?? []) {
    const key = issue.path[0]
    const field = isField(key) ? key : "name"
    errors[field] ??= FRIENDLY[field] ?? issue.message
  }
  return { ok: false, errors }
}

/** Live Δ preview next to "Rating after" (null until both ratings are numbers). */
export function previewDelta(form: ContestForm): number | null {
  const before = toNumber(form.ratingBefore)
  const after = toNumber(form.ratingAfter)
  if (before === null || after === null || !Number.isInteger(before) || !Number.isInteger(after)) {
    return null
  }
  return after - before
}
