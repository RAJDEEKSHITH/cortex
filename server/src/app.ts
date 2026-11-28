import cors from "cors"
import express from "express"
import type { Db } from "./db/client"
import { env } from "./env"
import { apiNotFound, errorHandler } from "./middleware/error"
import { requestLog } from "./middleware/request-log"
import { attemptsRouter } from "./routes/attempts"
import { backupRouter, type BackupDirs } from "./routes/backup"
import { contestsRouter } from "./routes/contests"
import { healthRouter } from "./routes/health"
import { problemsRouter } from "./routes/problems"
import { revisionRouter } from "./routes/revision"
import { searchRouter } from "./routes/search"
import { solutionsRouter } from "./routes/solutions"
import { statsRouter } from "./routes/stats"
import { todosRouter } from "./routes/todos"

export interface AppDeps {
  db: Db
  /** Log one line per request (dev server only; off in tests). */
  logRequests?: boolean
  /** Defaults to env (server/data/backups, server/exports). */
  dirs?: BackupDirs
}

export function createApp({ db, logRequests = false, dirs = env }: AppDeps) {
  const app = express()

  // The client normally goes through the Vite proxy (same origin); this only covers direct calls.
  app.use(cors({ origin: env.clientOrigin }))
  if (logRequests) app.use(requestLog)
  // A full JSON backup can be far larger than any normal request; body-parser skips a body that
  // was already parsed, so this route-specific limit wins over the general one below.
  app.use("/api/import/json", express.json({ limit: "200mb" }))
  app.use(express.json({ limit: "5mb" }))

  app.use("/api/health", healthRouter)
  app.use("/api", problemsRouter(db))
  app.use("/api", solutionsRouter(db))
  app.use("/api", attemptsRouter(db))
  app.use("/api", revisionRouter(db))
  app.use("/api", contestsRouter(db))
  app.use("/api", todosRouter(db))
  app.use("/api", statsRouter(db))
  app.use("/api", searchRouter(db))
  app.use("/api", backupRouter(db, dirs))

  app.use("/api", apiNotFound)
  app.use(errorHandler)

  return app
}
