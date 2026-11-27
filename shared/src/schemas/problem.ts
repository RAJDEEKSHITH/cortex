import { z } from "zod"
import { OUTCOMES, RATING_MAX, RATING_MIN, SOURCES } from "../constants/enums"
import { initialAttemptInputSchema, attemptSchema } from "./attempt"
import {
  contestRefSchema,
  contestResultSchema,
  csv,
  dateStrSchema,
  difficultyLabelSchema,
  idSchema,
  NON_EMPTY_MESSAGE,
  nonEmpty,
  nullableText,
  outcomeSchema,
  patternFilterSchema,
  patternIdSchema,
  platformIdSchema,
  queryBool,
  queryDate,
  queryId,
  queryInt,
  queryIntDefault,
  ratingSchema,
  revisionStatusSchema,
  sourceSchema,
  tagSchema,
  timestampSchema,
  uniqueArray,
  urlSchema,
} from "./common"
import { solutionSchema } from "./solution"

// ── Entity ──────────────────────────────────────────────────────────────────

export const problemSchema = z.object({
  id: idSchema,
  title: z.string(),
  url: z.string().nullable(),
  platform: platformIdSchema,
  externalId: z.string().nullable(),
  difficultyLabel: difficultyLabelSchema.nullable(),
  rating: z.number().int().nullable(),
  source: sourceSchema,
  contestId: idSchema.nullable(),
  contestResult: contestResultSchema.nullable(),
  revisionStatus: revisionStatusSchema,
  boardPosition: z.number(),
  revisionStatusChangedAt: timestampSchema.nullable(),
  keyInsight: z.string(),
  notesMd: z.string(),
  isStarred: z.boolean(),
  firstSolvedOn: dateStrSchema.nullable(),
  lastActivityOn: dateStrSchema.nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
})
export type Problem = z.infer<typeof problemSchema>

/** List rows leave out the (potentially large) notes. */
export const problemListItemSchema = problemSchema.omit({ notesMd: true }).extend({
  patterns: z.array(patternIdSchema),
  tags: z.array(z.string()),
  solutionCount: z.number().int(),
  attemptCount: z.number().int(),
  /** Outcome of the first successful attempt; null while unsolved. */
  firstOutcome: outcomeSchema.nullable(),
})
export type ProblemListItem = z.infer<typeof problemListItemSchema>

export const problemListResponseSchema = z.object({
  items: z.array(problemListItemSchema),
  total: z.number().int(),
})
export type ProblemListResponse = z.infer<typeof problemListResponseSchema>

export const problemDetailSchema = problemSchema.extend({
  patterns: z.array(patternIdSchema),
  tags: z.array(z.string()),
  solutions: z.array(solutionSchema),
  /** Newest first, each with its mistakes. */
  attempts: z.array(attemptSchema),
  contest: contestRefSchema.nullable(),
})
export type ProblemDetail = z.infer<typeof problemDetailSchema>

// ── Inputs ──────────────────────────────────────────────────────────────────

const titleSchema = z.string().trim().min(1, "Title is required").max(300)
const keyInsightSchema = z.string().trim().max(1000)
const notesSchema = z.string().max(1_000_000)
const patternsSchema = uniqueArray(patternIdSchema, 20)
const tagsSchema = uniqueArray(tagSchema, 20)

const PRACTICE_CONTEST_MESSAGE = "Only contest problems can have a contest or contest result"

export const problemCreateInputSchema = z
  .object({
    title: titleSchema,
    url: urlSchema.default(null),
    platform: platformIdSchema,
    externalId: nullableText(100).default(null),
    difficultyLabel: difficultyLabelSchema.nullable().default(null),
    rating: ratingSchema.nullable().default(null),
    source: sourceSchema.default("practice"),
    contestId: idSchema.nullable().default(null),
    contestResult: contestResultSchema.nullable().default(null),
    /** Quick add "Add to revision" puts it straight into To Revise. */
    revisionStatus: revisionStatusSchema.default("none"),
    keyInsight: keyInsightSchema.default(""),
    notesMd: notesSchema.default(""),
    isStarred: z.boolean().default(false),
    patterns: patternsSchema.default([]),
    tags: tagsSchema.default([]),
    initialAttempt: initialAttemptInputSchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.source === "practice" && (value.contestId !== null || value.contestResult !== null)) {
      ctx.addIssue({ code: "custom", path: ["source"], message: PRACTICE_CONTEST_MESSAGE })
    }
  })
export type ProblemCreateInput = z.input<typeof problemCreateInputSchema>
export type ProblemCreateData = z.output<typeof problemCreateInputSchema>

/** Partial update; arrays replace. Revision status changes go through `/api/revision/move`. */
export const problemPatchInputSchema = z
  .object({
    title: titleSchema,
    url: urlSchema,
    platform: platformIdSchema,
    externalId: nullableText(100),
    difficultyLabel: difficultyLabelSchema.nullable(),
    rating: ratingSchema.nullable(),
    source: sourceSchema,
    contestId: idSchema.nullable(),
    contestResult: contestResultSchema.nullable(),
    keyInsight: keyInsightSchema,
    notesMd: notesSchema,
    isStarred: z.boolean(),
    patterns: patternsSchema,
    tags: tagsSchema,
  })
  .partial()
  .refine(nonEmpty, { error: NON_EMPTY_MESSAGE })
export type ProblemPatchInput = z.input<typeof problemPatchInputSchema>
export type ProblemPatchData = z.output<typeof problemPatchInputSchema>

// ── List query ──────────────────────────────────────────────────────────────

export const PROBLEM_SORTS = ["solved", "activity", "created", "title", "rating"] as const
export type ProblemSort = (typeof PROBLEM_SORTS)[number]

export const PROBLEM_DATE_FIELDS = ["solved", "activity", "created"] as const
export type ProblemDateField = (typeof PROBLEM_DATE_FIELDS)[number]

export const SORT_ORDERS = ["asc", "desc"] as const
export type SortOrder = (typeof SORT_ORDERS)[number]

/** Outcome filter: first successful outcome, or `unsolved`. */
export const OUTCOME_FILTERS = [...OUTCOMES, "unsolved"] as const
export type OutcomeFilter = (typeof OUTCOME_FILTERS)[number]

export const PROBLEM_PAGE_SIZE = 50
export const PROBLEM_PAGE_SIZE_MAX = 200

export const problemListQuerySchema = z
  .object({
    q: z.string().trim().max(200).optional(),
    platform: csv(platformIdSchema),
    difficulty: csv(difficultyLabelSchema),
    ratingMin: queryInt(RATING_MIN, RATING_MAX),
    ratingMax: queryInt(RATING_MIN, RATING_MAX),
    pattern: csv(patternFilterSchema),
    tag: csv(z.string().trim().toLowerCase()),
    revision: csv(revisionStatusSchema),
    source: z.enum(SOURCES).optional(),
    contestId: queryId,
    outcome: csv(z.enum(OUTCOME_FILTERS)),
    starred: queryBool,
    dateField: z.enum(PROBLEM_DATE_FIELDS).default("solved"),
    from: queryDate,
    to: queryDate,
    sort: z.enum(PROBLEM_SORTS).default("created"),
    order: z.enum(SORT_ORDERS).default("desc"),
    limit: queryIntDefault(1, PROBLEM_PAGE_SIZE_MAX, PROBLEM_PAGE_SIZE),
    offset: queryIntDefault(0, Number.MAX_SAFE_INTEGER, 0),
  })
  .superRefine((value, ctx) => {
    if (
      value.ratingMin !== undefined &&
      value.ratingMax !== undefined &&
      value.ratingMin > value.ratingMax
    ) {
      ctx.addIssue({ code: "custom", path: ["ratingMin"], message: "ratingMin is above ratingMax" })
    }
    if (value.from !== undefined && value.to !== undefined && value.from > value.to) {
      ctx.addIssue({ code: "custom", path: ["from"], message: "from is after to" })
    }
  })
export type ProblemListQueryInput = z.input<typeof problemListQuerySchema>
export type ProblemListQuery = z.output<typeof problemListQuerySchema>

// ── Small endpoints ─────────────────────────────────────────────────────────

export const checkUrlQuerySchema = z.object({ url: z.string().trim().min(1, "url is required") })
export type CheckUrlQuery = z.infer<typeof checkUrlQuerySchema>

export const checkUrlResponseSchema = z.object({
  exists: z.boolean(),
  id: idSchema.optional(),
})
export type CheckUrlResponse = z.infer<typeof checkUrlResponseSchema>

export const tagCountSchema = z.object({ tag: z.string(), count: z.number().int() })
export type TagCount = z.infer<typeof tagCountSchema>
