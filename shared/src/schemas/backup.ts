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
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION, {
    error: `Not a Cortex backup (or from an unsupported version — expected schemaVersion ${BACKUP_SCHEMA_VERSION})`,
  }),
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

/** `GET /api/backups` — the SQLite backup folder and its files, newest first. */
export const backupFileSchema = z.object({
  name: z.string(),
  sizeBytes: z.number().int(),
  modifiedAt: timestampSchema,
})
export type BackupFile = z.infer<typeof backupFileSchema>

/** `POST /api/backups/:name/restore` — the server only accepts names from the backup list. */
export const backupRestoreParamsSchema = z.object({ name: z.string().min(1).max(200) })
export type BackupRestoreParams = z.infer<typeof backupRestoreParamsSchema>

export const backupListSchema = z.object({
  dir: z.string(),
  files: z.array(backupFileSchema),
})
export type BackupList = z.infer<typeof backupListSchema>
