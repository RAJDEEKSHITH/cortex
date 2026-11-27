import { type ApiErrorBody, ERROR_CODES } from "@cortex/shared"
import type { ErrorRequestHandler, RequestHandler } from "express"
import { ZodError } from "zod"
import { AppError, notFound } from "../lib/errors"
import { logger } from "../lib/logger"

function send(res: Parameters<ErrorRequestHandler>[2], status: number, body: ApiErrorBody) {
  res.status(status).json(body)
}

function zodMessage(error: ZodError): string {
  const first = error.issues[0]
  if (!first) return "Invalid input"
  const where = first.path.join(".")
  const more = error.issues.length > 1 ? ` (+${error.issues.length - 1} more)` : ""
  return `${where ? `${where}: ` : ""}${first.message}${more}`
}

/** body-parser errors carry `type` and `status` (malformed JSON, body too large). */
function bodyParserStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null) return null
  if (!("type" in error) || typeof error.type !== "string") return null
  if (!("status" in error) || typeof error.status !== "number") return null
  return error.status
}

/** Unknown `/api/*` routes. */
export const apiNotFound: RequestHandler = (req) => {
  throw notFound(`No route for ${req.method} ${req.originalUrl}`)
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ZodError) {
    send(res, 400, {
      error: { code: ERROR_CODES.validation, message: zodMessage(error), details: error.issues },
    })
    return
  }
  if (error instanceof AppError) {
    const body: ApiErrorBody = { error: { code: error.code, message: error.message } }
    if (error.details !== undefined) body.error.details = error.details
    send(res, error.status, body)
    return
  }
  const parserStatus = bodyParserStatus(error)
  if (parserStatus !== null && parserStatus < 500) {
    const message = parserStatus === 413 ? "Request body is too large" : "Malformed JSON body"
    send(res, parserStatus, { error: { code: ERROR_CODES.badRequest, message } })
    return
  }
  logger.error("Unhandled error", error)
  send(res, 500, { error: { code: ERROR_CODES.internal, message: "Something went wrong" } })
}
