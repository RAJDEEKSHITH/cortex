import { openDb, IN_MEMORY, type Db } from "../src/db/client"
import { runMigrations } from "../src/db/migrate"

/** A fresh in-memory database with the real migrations applied. */
export function createTestDb(): Db {
  const { db } = openDb(IN_MEMORY)
  runMigrations(db)
  return db
}
