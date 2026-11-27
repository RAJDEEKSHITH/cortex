import { z } from "zod"
import {
  csv,
  dateStrSchema,
  difficultyLabelSchema,
  idSchema,
  patternFilterSchema,
  patternIdSchema,
  platformIdSchema,
  revisionStatusSchema,
  timestampSchema,
} from "./common"

export const boardCardSchema = z.object({
  id: idSchema,
  title: z.string(),
  /** For "Open link" on the card and `o` in the session. */
  url: z.string().nullable(),
  platform: platformIdSchema,
  difficultyLabel: difficultyLabelSchema.nullable(),
  rating: z.number().int().nullable(),
  patterns: z.array(patternIdSchema),
  /** Sent but hidden by default in the UI. */
  keyInsight: z.string(),
  lastActivityOn: dateStrSchema.nullable(),
  revisionStatusChangedAt: timestampSchema.nullable(),
  revisionCount: z.number().int(),
})
export type BoardCard = z.infer<typeof boardCardSchema>

export const boardResponseSchema = z.object({
  to_revise: z.array(boardCardSchema),
  revising: z.array(boardCardSchema),
  confident: z.array(boardCardSchema),
})
export type BoardResponse = z.infer<typeof boardResponseSchema>

export const boardQuerySchema = z.object({
  platform: csv(platformIdSchema),
  pattern: csv(patternFilterSchema),
})
export type BoardQueryInput = z.input<typeof boardQuerySchema>
export type BoardQuery = z.output<typeof boardQuerySchema>

/**
 * `beforeId` = card directly above the drop position, `afterId` = card directly below
 * (both in the target column, after the drop). `status: "none"` removes from the board.
 */
export const revisionMoveInputSchema = z
  .object({
    problemId: idSchema,
    status: revisionStatusSchema,
    beforeId: idSchema.nullable().optional(),
    afterId: idSchema.nullable().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.beforeId != null && value.beforeId === value.afterId) {
      ctx.addIssue({
        code: "custom",
        path: ["afterId"],
        message: "beforeId and afterId are the same",
      })
    }
    if (value.beforeId === value.problemId || value.afterId === value.problemId) {
      ctx.addIssue({
        code: "custom",
        path: ["problemId"],
        message: "A card can't be its own neighbor",
      })
    }
  })
export type RevisionMoveInput = z.infer<typeof revisionMoveInputSchema>

export const revisionMoveResponseSchema = z.object({
  id: idSchema,
  status: revisionStatusSchema,
  position: z.number(),
})
export type RevisionMoveResponse = z.infer<typeof revisionMoveResponseSchema>
