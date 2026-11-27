import type { RequestHandler } from "express"
import { logger } from "../lib/logger"

/** One line per request in dev: `GET /api/problems?limit=5 200 3ms`. */
export const requestLog: RequestHandler = (req, res, next) => {
  const start = performance.now()
  res.on("finish", () => {
    const ms = Math.round(performance.now() - start)
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
  })
  next()
}
