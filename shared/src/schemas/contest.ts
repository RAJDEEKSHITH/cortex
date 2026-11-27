import { z } from "zod"
import {
  contestRefSchema,
  dateStrSchema,
  idSchema,
  NON_EMPTY_MESSAGE,
  nonEmpty,
  platformIdSchema,
  timestampSchema,
  urlSchema,
} from "./common"
import { problemListItemSchema } from "./problem"

export const contestSchema = z.object({
  id: idSchema,
  platform: platformIdSchema,
  name: z.string(),
  url: z.string().nullable(),
  date: dateStrSchema,
  isRated: z.boolean(),
  rank: z.number().int().nullable(),
  ratingBefore: z.number().int().nullable(),
  ratingAfter: z.number().int().nullable(),
  problemsTotal: z.number().int().nullable(),
  notesMd: z.string(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
})
export type Contest = z.infer<typeof contestSchema>

export const contestListItemSchema = contestSchema.extend({
  solvedInContest: z.number().int(),
  upsolved: z.number().int(),
  upsolvePending: z.number().int(),
  /** ratingAfter − ratingBefore when both are known. */
  ratingDelta: z.number().int().nullable(),
})
export type ContestListItem = z.infer<typeof contestListItemSchema>

export const contestDetailSchema = contestListItemSchema.extend({
  problems: z.array(problemListItemSchema),
})
export type ContestDetail = z.infer<typeof contestDetailSchema>

export const contestListQuerySchema = z.object({ platform: platformIdSchema.optional() })
export type ContestListQuery = z.infer<typeof contestListQuerySchema>

const nameSchema = z.string().trim().min(1, "Contest name is required").max(200)
const rankSchema = z.number().int().positive()
const contestRatingSchema = z.number().int().min(0).max(5000)
const problemsTotalSchema = z.number().int().min(1).max(50)
const notesSchema = z.string().max(1_000_000)

export const contestCreateInputSchema = z.object({
  platform: platformIdSchema,
  name: nameSchema,
  url: urlSchema.default(null),
  date: dateStrSchema,
  isRated: z.boolean().default(true),
  rank: rankSchema.nullable().default(null),
  ratingBefore: contestRatingSchema.nullable().default(null),
  ratingAfter: contestRatingSchema.nullable().default(null),
  problemsTotal: problemsTotalSchema.nullable().default(null),
  notesMd: notesSchema.default(""),
})
export type ContestCreateInput = z.input<typeof contestCreateInputSchema>
export type ContestCreateData = z.output<typeof contestCreateInputSchema>

export const contestPatchInputSchema = z
  .object({
    platform: platformIdSchema,
    name: nameSchema,
    url: urlSchema,
    date: dateStrSchema,
    isRated: z.boolean(),
    rank: rankSchema.nullable(),
    ratingBefore: contestRatingSchema.nullable(),
    ratingAfter: contestRatingSchema.nullable(),
    problemsTotal: problemsTotalSchema.nullable(),
    notesMd: notesSchema,
  })
  .partial()
  .refine(nonEmpty, { error: NON_EMPTY_MESSAGE })
export type ContestPatchInput = z.input<typeof contestPatchInputSchema>
export type ContestPatchData = z.output<typeof contestPatchInputSchema>

/** Upsolve queue row: a pending contest problem with its contest. */
export const upsolveItemSchema = problemListItemSchema.extend({ contest: contestRefSchema })
export type UpsolveItem = z.infer<typeof upsolveItemSchema>

export const ratingHistoryQuerySchema = z.object({ platform: platformIdSchema.optional() })
export type RatingHistoryQuery = z.infer<typeof ratingHistoryQuerySchema>

export const ratingPointSchema = z.object({
  date: dateStrSchema,
  rating: z.number().int(),
  contestId: idSchema,
  name: z.string(),
  platform: platformIdSchema,
  /** For the chart tooltip. */
  rank: z.number().int().nullable(),
  ratingDelta: z.number().int().nullable(),
})
export type RatingPoint = z.infer<typeof ratingPointSchema>
