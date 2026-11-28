import { BACKUP_SCHEMA_VERSION, type Backup, type ImportResponse } from "@cortex/shared"
import { asc } from "drizzle-orm"
import type { SQLiteTable } from "drizzle-orm/sqlite-core"
import type { Db, DbExecutor, Tx } from "../db/client"
import {
  attemptMistakes,
  attempts,
  contests,
  problemPatterns,
  problems,
  problemTags,
  solutions,
  todos,
} from "../db/schema"
import { badRequest } from "../lib/errors"
import { backupBeforeImport } from "./backups"
import { rebuildSearchIndex } from "./search"

/** Every row of every table, as stored (ids, derived fields and timestamps included). */
export function exportBackup(db: DbExecutor, now = new Date()): Backup {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    problems: db.select().from(problems).orderBy(asc(problems.id)).all(),
    problemPatterns: db.select().from(problemPatterns).all(),
    problemTags: db.select().from(problemTags).all(),
    solutions: db.select().from(solutions).orderBy(asc(solutions.id)).all(),
    attempts: db.select().from(attempts).orderBy(asc(attempts.id)).all(),
    attemptMistakes: db.select().from(attemptMistakes).all(),
    contests: db.select().from(contests).orderBy(asc(contests.id)).all(),
    todos: db.select().from(todos).orderBy(asc(todos.id)).all(),
  }
}

/** Children first, so foreign keys never point at a deleted row. */
export function clearAllData(tx: Tx): void {
  tx.delete(todos).run()
  tx.delete(attemptMistakes).run()
  tx.delete(attempts).run()
  tx.delete(solutions).run()
  tx.delete(problemTags).run()
  tx.delete(problemPatterns).run()
  tx.delete(problems).run()
  tx.delete(contests).run()
}

// Well under SQLite's bound-parameter limit even for the widest table (problems, 20 columns).
const CHUNK = 200

function insertAll<T extends SQLiteTable>(tx: Tx, table: T, rows: T["$inferInsert"][]): void {
  for (let i = 0; i < rows.length; i += CHUNK) {
    tx.insert(table)
      .values(rows.slice(i, i + CHUNK))
      .run()
  }
}

/** A constraint error anywhere in the cause chain (Drizzle wraps the driver's SqliteError). */
function constraintMessage(error: unknown): string | null {
  let current: unknown = error
  while (current instanceof Error) {
    const code = (current as Error & { code?: unknown }).code
    if (typeof code === "string" && code.startsWith("SQLITE_CONSTRAINT")) return current.message
    current = current.cause
  }
  return null
}

/**
 * Replaces all data with the dump (IMPLEMENTATION.md §8): SQLite backup first, then one
 * transaction — any broken reference or duplicate rolls everything back and answers 400.
 */
export async function importBackup(
  db: Db,
  data: Backup,
  backupsDir: string,
  now = new Date()
): Promise<ImportResponse> {
  await backupBeforeImport(db, backupsDir, now)
  try {
    db.transaction((tx) => {
      clearAllData(tx)
      // Parents before children (contests ← problems ← patterns/tags/solutions/attempts/todos).
      insertAll(tx, contests, data.contests)
      insertAll(tx, problems, data.problems)
      insertAll(tx, problemPatterns, data.problemPatterns)
      insertAll(tx, problemTags, data.problemTags)
      insertAll(tx, solutions, data.solutions)
      insertAll(tx, attempts, data.attempts)
      insertAll(tx, attemptMistakes, data.attemptMistakes)
      insertAll(tx, todos, data.todos)
      rebuildSearchIndex(tx)
    })
  } catch (error) {
    const message = constraintMessage(error)
    if (message) throw badRequest(`Backup data is inconsistent (nothing was changed): ${message}`)
    throw error
  }
  return {
    imported: {
      problems: data.problems.length,
      solutions: data.solutions.length,
      attempts: data.attempts.length,
      contests: data.contests.length,
      todos: data.todos.length,
    },
  }
}
