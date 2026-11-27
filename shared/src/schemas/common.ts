import { z } from "zod"
import {
  CONTEST_RESULTS,
  DIFFICULTY_LABELS,
  OUTCOMES,
  RATING_MAX,
  RATING_MIN,
  REVISION_STATUSES,
  SOURCES,
  ATTEMPT_TYPES,
} from "../constants/enums"
import { MISTAKE_IDS } from "../constants/mistakes"
import { isPatternCategoryId, isPatternId, PATTERN_IDS } from "../constants/patterns"
import { PLATFORM_IDS } from "../constants/platforms"
import { isValidDateStr } from "../utils/dates"

// ── Primitives ──────────────────────────────────────────────────────────────

export const idSchema = z.number().int().positive()
/** Ids arriving as route params / query strings. */
export const idParamSchema = z.coerce.number().int().positive()
export const idParamsSchema = z.object({ id: idParamSchema })
export type IdParams = z.infer<typeof idParamsSchema>

export const dateStrSchema = z.string().refine(isValidDateStr, {
  error: "Expected a date as YYYY-MM-DD",
})
/** ISO timestamp (`createdAt`, `updatedAt`, …) — produced by the server, not validated strictly. */
export const timestampSchema = z.string()

export const dateRangeSchema = z.object({ from: dateStrSchema, to: dateStrSchema })

// ── Domain enums ────────────────────────────────────────────────────────────

export const platformIdSchema = z.enum(PLATFORM_IDS, { error: "Unknown platform" })
export const patternIdSchema = z.enum(PATTERN_IDS, { error: "Unknown pattern" })
export const mistakeIdSchema = z.enum(MISTAKE_IDS, { error: "Unknown mistake" })
export const attemptTypeSchema = z.enum(ATTEMPT_TYPES)
export const outcomeSchema = z.enum(OUTCOMES)
export const revisionStatusSchema = z.enum(REVISION_STATUSES)
export const sourceSchema = z.enum(SOURCES)
export const contestResultSchema = z.enum(CONTEST_RESULTS)
export const difficultyLabelSchema = z.enum(DIFFICULTY_LABELS)
export const ratingSchema = z.number().int().min(RATING_MIN).max(RATING_MAX)

/** A pattern id or a whole category id (filters: a category matches any pattern in it). */
export const patternFilterSchema = z
  .string()
  .refine((v) => isPatternId(v) || isPatternCategoryId(v), { error: "Unknown pattern or category" })

export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Tag can't be empty")
  .max(32, "Tags are at most 32 characters")
  .regex(/^[^,]+$/, "Tags can't contain commas")

/** Optional text field where an empty string means "not set". */
export function nullableText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
}

export const urlSchema = nullableText(2000)

/** Array without duplicates (order of first occurrence kept). */
export function uniqueArray<T extends z.ZodType>(item: T, max: number) {
  return z
    .array(item)
    .max(max)
    .transform((items) => [...new Set(items)])
}

/** At least one field present — for PATCH bodies. */
export function nonEmpty<T extends object>(value: T): boolean {
  return Object.values(value).some((v) => v !== undefined)
}
export const NON_EMPTY_MESSAGE = "Nothing to update"

// ── Query-string helpers (values arrive as strings, possibly repeated) ──────

function blankToUndefined(value: unknown): unknown {
  return value === "" ? undefined : value
}

/** `a,b,c` or repeated keys → array; empty → undefined. */
export function csv<T extends z.ZodType>(item: T) {
  return z.preprocess((value) => {
    if (value === undefined || value === "") return undefined
    const parts = (Array.isArray(value) ? value : [value])
      .flatMap((v) => (typeof v === "string" ? v.split(",") : [v]))
      .map((v) => (typeof v === "string" ? v.trim() : v))
      .filter((v) => v !== "")
    return parts.length > 0 ? parts : undefined
  }, z.array(item).optional())
}

export function queryInt(min: number, max: number) {
  return z.preprocess(blankToUndefined, z.coerce.number().int().min(min).max(max).optional())
}

export function queryIntDefault(min: number, max: number, fallback: number) {
  return z.preprocess(blankToUndefined, z.coerce.number().int().min(min).max(max).default(fallback))
}

export const queryBool = z.preprocess((value) => {
  if (value === "true" || value === "1") return true
  if (value === "false" || value === "0") return false
  return blankToUndefined(value)
}, z.boolean().optional())

export const queryDate = z.preprocess(blankToUndefined, dateStrSchema.optional())
export const queryId = z.preprocess(blankToUndefined, idParamSchema.optional())

// ── Small references embedded in other payloads ─────────────────────────────

export const problemRefSchema = z.object({
  id: idSchema,
  title: z.string(),
  platform: platformIdSchema,
})
export type ProblemRef = z.infer<typeof problemRefSchema>

export const contestRefSchema = z.object({
  id: idSchema,
  name: z.string(),
  date: dateStrSchema,
})
export type ContestRef = z.infer<typeof contestRefSchema>
