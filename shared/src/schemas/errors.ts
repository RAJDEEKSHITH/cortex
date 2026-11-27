import { z } from "zod"

export const ERROR_CODES = {
  validation: "VALIDATION_ERROR",
  badRequest: "BAD_REQUEST",
  notFound: "NOT_FOUND",
  duplicateUrl: "DUPLICATE_URL",
  conflict: "CONFLICT",
  internal: "INTERNAL_ERROR",
} as const

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES]

/** Every non-2xx response body: `{ error: { code, message, details? } }`. */
export const apiErrorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
})
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>

/** `details` of a DUPLICATE_URL error. */
export const duplicateUrlDetailsSchema = z.object({ id: z.number().int().positive() })
export type DuplicateUrlDetails = z.infer<typeof duplicateUrlDetailsSchema>
