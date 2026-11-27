import path from "node:path"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { env, SERVER_ROOT } from "../env"
import { isMainModule } from "../lib/is-main"
import { logger } from "../lib/logger"
import { openDb, type Db } from "./client"

export const MIGRATIONS_DIR = path.join(SERVER_ROOT, "drizzle")

/** Applies pending migrations from `server/drizzle`. Safe to run on every start. */
export function runMigrations(db: Db): void {
  migrate(db, { migrationsFolder: MIGRATIONS_DIR })
}

if (isMainModule(import.meta.url)) {
  const { sqlite, db } = openDb(env.dbPath)
  runMigrations(db)
  sqlite.close()
  logger.info(`Migrations applied to ${env.dbPath}`)
}
