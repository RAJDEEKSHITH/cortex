import { APP_NAME, todayLocal } from "@cortex/shared"
import { createApp } from "./app"
import { openDb } from "./db/client"
import { runMigrations } from "./db/migrate"
import { env } from "./env"
import { logger } from "./lib/logger"
import { ensureDailyBackup } from "./services/backups"
import { ensureSearchIndex } from "./services/search"

const { db } = openDb(env.dbPath)
// Before migrating, so a migration that goes wrong can be rolled back from today's copy.
// Never disable this (CLAUDE.md §6).
await ensureDailyBackup(db, env.backupsDir, todayLocal())
runMigrations(db)
ensureSearchIndex(db)

const app = createApp({ db, logRequests: env.isDev })

// Loopback only: on any other interface, anyone on the same network could read or replace the data.
app.listen(env.port, "127.0.0.1", (error) => {
  if (error) {
    logger.error(`Failed to start on port ${env.port}`, error)
    process.exit(1)
  }
  logger.info(`${APP_NAME} API listening on http://127.0.0.1:${env.port} (db: ${env.dbPath})`)
})
