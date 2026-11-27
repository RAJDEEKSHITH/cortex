import fs from "node:fs"
import { env } from "../env"
import { logger } from "../lib/logger"
import { openDb } from "./client"
import { runMigrations } from "./migrate"

// Dev only: deletes the database (incl. WAL/SHM side files) and recreates an empty schema.
// Backups in server/data/backups are left alone.

const files = [env.dbPath, `${env.dbPath}-wal`, `${env.dbPath}-shm`]

try {
  for (const file of files) fs.rmSync(file, { force: true })
} catch (error) {
  const code = error instanceof Error && "code" in error ? error.code : undefined
  if (code === "EBUSY" || code === "EPERM") {
    logger.error("The database is in use — stop `pnpm dev` (and Drizzle Studio) and try again.")
    process.exit(1)
  }
  throw error
}

const { sqlite, db } = openDb(env.dbPath)
runMigrations(db)
sqlite.close()
logger.info(`Database reset: ${env.dbPath}`)
