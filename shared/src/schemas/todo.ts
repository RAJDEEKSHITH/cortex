import { z } from "zod"
import { idSchema, NON_EMPTY_MESSAGE, nonEmpty, problemRefSchema, timestampSchema } from "./common"

export const TODO_STATUSES = ["active", "done", "all"] as const
export type TodoStatus = (typeof TODO_STATUSES)[number]

export const todoRowSchema = z.object({
  id: idSchema,
  text: z.string(),
  done: z.boolean(),
  doneAt: timestampSchema.nullable(),
  position: z.number(),
  problemId: idSchema.nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
})
export type TodoRow = z.infer<typeof todoRowSchema>

/** API shape: row + the linked problem's title/platform for the chip. */
export const todoSchema = todoRowSchema.extend({ problem: problemRefSchema.nullable() })
export type Todo = z.infer<typeof todoSchema>

export const todoListQuerySchema = z.object({
  status: z.enum(TODO_STATUSES).default("active"),
})
export type TodoListQuery = z.output<typeof todoListQuerySchema>

const textSchema = z.string().trim().min(1, "Todo can't be empty").max(500)

export const todoCreateInputSchema = z.object({
  text: textSchema,
  problemId: idSchema.nullable().default(null),
})
export type TodoCreateInput = z.input<typeof todoCreateInputSchema>
export type TodoCreateData = z.output<typeof todoCreateInputSchema>

export const todoPatchInputSchema = z
  .object({
    text: textSchema,
    done: z.boolean(),
    problemId: idSchema.nullable(),
  })
  .partial()
  .refine(nonEmpty, { error: NON_EMPTY_MESSAGE })
export type TodoPatchInput = z.input<typeof todoPatchInputSchema>
export type TodoPatchData = z.output<typeof todoPatchInputSchema>

/** Same neighbor semantics as the revision board (`beforeId` above, `afterId` below). */
export const todoMoveInputSchema = z.object({
  id: idSchema,
  beforeId: idSchema.nullable().optional(),
  afterId: idSchema.nullable().optional(),
})
export type TodoMoveInput = z.infer<typeof todoMoveInputSchema>
