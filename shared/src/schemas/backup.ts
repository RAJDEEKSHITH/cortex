import { z } from "zod"
import { attemptSchema } from "./attempt"
import { idSchema, mistakeIdSchema, patternIdSchema, timestampSchema } from "./common"
import { contestSchema } from "./contest"
import { problemSchema } from "./problem"
import { solutionSchema } from "./solution"
import { todoRowSchema } from "./todo"

/** Bump when the dump shape changes; import rejects other versions. */
export const BACKUP_SCHEMA_VERSION = 1

export const backupSchema = z.object({
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
  exportedAt: timestampSchema,
  problems: z.array(problemSchema),
  problemPatterns: z.array(z.object({ problemId: idSchema, patternId: patternIdSchema })),
  problemTags: z.array(z.object({ problemId: idSchema, tag: z.string() })),
  solutions: z.array(solutionSchema),
  attempts: z.array(attemptSchema.omit({ mistakes: true })),
  attemptMistakes: z.array(z.object({ attemptId: idSchema, mistakeId: mistakeIdSchema })),
  contests: z.array(contestSchema),
  todos: z.array(todoRowSchema),
})
export type Backup = z.infer<typeof backupSchema>

export const importResponseSchema = z.object({
  imported: z.record(z.string(), z.number().int()),
})
export type ImportResponse = z.infer<typeof importResponseSchema>

export const markdownExportResponseSchema = z.object({
  path: z.string(),
  files: z.number().int(),
})
export type MarkdownExportResponse = z.infer<typeof markdownExportResponseSchema>
