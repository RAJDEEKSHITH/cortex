import { z } from "zod"
import type { AttemptType, Outcome } from "../constants/enums"
import {
  attemptTypeSchema,
  dateStrSchema,
  idSchema,
  mistakeIdSchema,
  NON_EMPTY_MESSAGE,
  nonEmpty,
  outcomeSchema,
  problemRefSchema,
  timestampSchema,
  uniqueArray,
} from "./common"

export const timeTakenSchema = z.number().int().min(1).max(1440)
const attemptNotesSchema = z.string().max(20_000)
const mistakesSchema = uniqueArray(mistakeIdSchema, 30)

/**
 * The outcome rule shared by create and update: a revision has no outcome, solve/resolve need one.
 * Returns an error message, or null when valid. (Solve-vs-resolve depends on the problem's history
 * and is checked by the server.)
 */
export function attemptOutcomeIssue(type: AttemptType, outcome: Outcome | null): string | null {
  if (type === "revision" && outcome !== null) return "A revision has no outcome"
  if (type !== "revision" && outcome === null) return "Choose an outcome for a solve or re-solve"
  return null
}

export const attemptSchema = z.object({
  id: idSchema,
  problemId: idSchema,
  type: attemptTypeSchema,
  outcome: outcomeSchema.nullable(),
  date: dateStrSchema,
  timeTakenMin: z.number().int().nullable(),
  notes: z.string(),
  mistakes: z.array(mistakeIdSchema),
  createdAt: timestampSchema,
})
export type Attempt = z.infer<typeof attemptSchema>

export const attemptCreateInputSchema = z
  .object({
    type: attemptTypeSchema,
    outcome: outcomeSchema.nullable().default(null),
    date: dateStrSchema,
    timeTakenMin: timeTakenSchema.nullable().default(null),
    notes: attemptNotesSchema.default(""),
    mistakes: mistakesSchema.default([]),
  })
  .superRefine((value, ctx) => {
    const issue = attemptOutcomeIssue(value.type, value.outcome)
    if (issue) ctx.addIssue({ code: "custom", path: ["outcome"], message: issue })
  })
export type AttemptCreateInput = z.input<typeof attemptCreateInputSchema>
export type AttemptCreateData = z.output<typeof attemptCreateInputSchema>

/** Partial update; the server re-checks `attemptOutcomeIssue` on the merged result. */
export const attemptPatchInputSchema = z
  .object({
    type: attemptTypeSchema,
    outcome: outcomeSchema.nullable(),
    date: dateStrSchema,
    timeTakenMin: timeTakenSchema.nullable(),
    notes: attemptNotesSchema,
    mistakes: mistakesSchema,
  })
  .partial()
  .refine(nonEmpty, { error: NON_EMPTY_MESSAGE })
export type AttemptPatchInput = z.input<typeof attemptPatchInputSchema>
export type AttemptPatchData = z.output<typeof attemptPatchInputSchema>

/** The "I solved it" part of quick add: always a first `solve`. */
export const initialAttemptInputSchema = z.object({
  type: z.literal("solve").default("solve"),
  outcome: outcomeSchema,
  date: dateStrSchema,
  timeTakenMin: timeTakenSchema.nullable().default(null),
  notes: attemptNotesSchema.default(""),
  mistakes: mistakesSchema.default([]),
})
export type InitialAttemptInput = z.input<typeof initialAttemptInputSchema>
export type InitialAttemptData = z.output<typeof initialAttemptInputSchema>

/** Attempt with its problem — dashboard "recent activity". */
export const recentAttemptSchema = attemptSchema.extend({ problem: problemRefSchema })
export type RecentAttempt = z.infer<typeof recentAttemptSchema>
