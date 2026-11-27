import type { RequestHandler } from "express"
import type { z } from "zod"

interface Schemas {
  params?: z.ZodType
  query?: z.ZodType
  body?: z.ZodType
}

type Out<S, K extends keyof Schemas> =
  S extends Record<K, infer T extends z.ZodType> ? z.output<T> : Record<string, never>

/**
 * Parses params / query / body with the given zod schemas and replaces them on `req` with the
 * parsed values (coerced, defaulted, trimmed). A failure becomes a 400 via the error handler.
 * Handlers after it see the parsed types: `router.get("/", validate({ query: s }), (req) => req.query)`.
 */
export function validate<S extends Schemas>(
  schemas: S
): RequestHandler<Out<S, "params">, unknown, Out<S, "body">, Out<S, "query">> {
  const handler: RequestHandler = (req, _res, next) => {
    if (schemas.params) req.params = schemas.params.parse(req.params) as typeof req.params
    if (schemas.body) req.body = schemas.body.parse(req.body ?? {})
    if (schemas.query) {
      // Express 5 exposes `req.query` as a getter on the prototype, so it can't be assigned.
      Object.defineProperty(req, "query", {
        value: schemas.query.parse(req.query),
        writable: true,
        configurable: true,
        enumerable: true,
      })
    }
    next()
  }
  // The parsed values are exactly the schemas' outputs; TS can't follow that through `S`.
  return handler as unknown as RequestHandler<
    Out<S, "params">,
    unknown,
    Out<S, "body">,
    Out<S, "query">
  >
}
