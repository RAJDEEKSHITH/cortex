import { ERROR_CODES, type ErrorCode } from "@cortex/shared"

/** An error with an HTTP status that the error handler turns into the standard error body. */
export class AppError extends Error {
  readonly status: number
  readonly code: ErrorCode
  readonly details: unknown

  constructor(status: number, code: ErrorCode, message: string, details?: unknown) {
    super(message)
    this.name = "AppError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export function badRequest(message: string, details?: unknown): AppError {
  return new AppError(400, ERROR_CODES.badRequest, message, details)
}

export function notFound(message: string): AppError {
  return new AppError(404, ERROR_CODES.notFound, message)
}

export function conflict(message: string, details?: unknown): AppError {
  return new AppError(409, ERROR_CODES.conflict, message, details)
}

/** Throws a 404 unless `value` is present — `const p = found(row, "Problem 3 not found")`. */
export function found<T>(value: T | undefined | null, message: string): T {
  if (value === undefined || value === null) throw notFound(message)
  return value
}
