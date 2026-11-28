import fs from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3"
import * as schema from "./schema"

/** `$client` = the better-sqlite3 handle (backups use its online backup API). */
export type Db = BetterSQLite3Database<typeof schema> & { $client: Database.Database }

export interface DbHandle {
  sqlite: Database.Database
  db: Db
}

export const IN_MEMORY = ":memory:"

/** Opens (creating the data directory if needed) and applies the required pragmas. */
export function openDb(filePath: string): DbHandle {
  if (filePath !== IN_MEMORY) fs.mkdirSync(path.dirname(filePath), { recursive: true })
  const sqlite = new Database(filePath)
  sqlite.pragma("journal_mode = WAL")
  sqlite.pragma("foreign_keys = ON")
  return { sqlite, db: drizzle(sqlite, { schema }) }
}

/** A transaction handle from `db.transaction((tx) => …)`. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]
/** Anything queries can run on — services accept either so callers control the transaction. */
export type DbExecutor = Db | Tx
