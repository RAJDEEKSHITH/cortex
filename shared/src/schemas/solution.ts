import { z } from "zod"
import { idSchema, NON_EMPTY_MESSAGE, nonEmpty, timestampSchema } from "./common"

export const DEFAULT_SOLUTION_LANGUAGE = "cpp"

const titleSchema = z.string().trim().min(1, "Name the approach").max(120)
const languageSchema = z.string().trim().min(1).max(20)
const complexitySchema = z.string().trim().max(100)
const bodySchema = z.string().max(1_000_000)

export const solutionSchema = z.object({
  id: idSchema,
  problemId: idSchema,
  title: z.string(),
  language: z.string(),
  timeComplexity: z.string(),
  spaceComplexity: z.string(),
  bodyMd: z.string(),
  position: z.number().int(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
})
export type Solution = z.infer<typeof solutionSchema>

export const solutionCreateInputSchema = z.object({
  title: titleSchema,
  language: languageSchema.default(DEFAULT_SOLUTION_LANGUAGE),
  timeComplexity: complexitySchema.default(""),
  spaceComplexity: complexitySchema.default(""),
  bodyMd: bodySchema.default(""),
})
export type SolutionCreateInput = z.input<typeof solutionCreateInputSchema>
export type SolutionCreateData = z.output<typeof solutionCreateInputSchema>

export const solutionPatchInputSchema = z
  .object({
    title: titleSchema,
    language: languageSchema,
    timeComplexity: complexitySchema,
    spaceComplexity: complexitySchema,
    bodyMd: bodySchema,
  })
  .partial()
  .refine(nonEmpty, { error: NON_EMPTY_MESSAGE })
export type SolutionPatchInput = z.input<typeof solutionPatchInputSchema>
export type SolutionPatchData = z.output<typeof solutionPatchInputSchema>

export const solutionOrderInputSchema = z.object({
  ids: z
    .array(idSchema)
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, { error: "Duplicate solution ids" }),
})
export type SolutionOrderInput = z.infer<typeof solutionOrderInputSchema>
