import fs from "node:fs"
import path from "node:path"
import type { BackupList } from "@cortex/shared"
import type { Db } from "../db/client"
import { fileStamp } from "../lib/dates"
import { logger } from "../lib/logger"

// SQLite file backups (IMPLEMENTATION.md §8): one per day on server start, one before every JSON
// import. Each kind keeps its newest KEEP files; nothing else in the folder is touched.

export const KEEP_BACKUPS = 14

const DAILY = /^cortex-\d{4}-\d{2}-\d{2}\.db$/
const PRE_IMPORT = /^cortex-pre-import-\d{8}-\d{6}(-\d+)?\.db$/

/** Only names this module writes count as backups (also keeps restore requests inside the folder). */
export const isBackupFileName = (name: string) => DAILY.test(name) || PRE_IMPORT.test(name)

/** Same-second pre-import copies get "-2", "-3"…; the unsuffixed one counts as "-1". */
const chronoKey = (name: string) => name.replace(/(\d{6})\.db$/, "$1-1.db")
/** Code-unit order (localeCompare may ignore punctuation such as "-"). */
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Consistent online copy (better-sqlite3 backup API — safe while the server is running). */
async function backupTo(db: Db, dir: string, name: string): Promise<string> {
  fs.mkdirSync(dir, { recursive: true })
  const target = path.join(dir, name)
  await db.$client.backup(target)
  return target
}

/** Oldest first beyond `keep` are deleted. Names sort chronologically, so sort by name. */
export function pruneBackups(dir: string, pattern: RegExp, keep = KEEP_BACKUPS): string[] {
  if (!fs.existsSync(dir)) return []
  const matching = fs
    .readdirSync(dir)
    .filter((name) => pattern.test(name))
    .sort((a, b) => compare(chronoKey(a), chronoKey(b)))
  const stale = matching.slice(0, Math.max(0, matching.length - keep))
  for (const name of stale) fs.rmSync(path.join(dir, name))
  return stale
}

/** Server start: `cortex-YYYY-MM-DD.db` unless today's exists, then keep the newest 14. */
export async function ensureDailyBackup(db: Db, dir: string, today: string): Promise<void> {
  const name = `cortex-${today}.db`
  if (fs.existsSync(path.join(dir, name))) return
  const target = await backupTo(db, dir, name)
  pruneBackups(dir, DAILY)
  logger.info(`Backup written to ${target}`)
}

/**
 * Safety copy taken right before an import replaces everything. Two imports in the same second
 * must not share a name — the second copy would overwrite the only copy of the original data.
 */
export async function backupBeforeImport(db: Db, dir: string, now: Date): Promise<string> {
  const stamp = fileStamp(now, { seconds: true })
  let name = `cortex-pre-import-${stamp}.db`
  for (let n = 2; fs.existsSync(path.join(dir, name)); n++) {
    name = `cortex-pre-import-${stamp}-${n}.db`
  }
  const target = await backupTo(db, dir, name)
  pruneBackups(dir, PRE_IMPORT)
  return target
}

export function listBackups(dir: string): BackupList {
  if (!fs.existsSync(dir)) return { dir, files: [] }
  const files = fs
    .readdirSync(dir)
    .filter(isBackupFileName)
    .map((name) => {
      const stat = fs.statSync(path.join(dir, name))
      return { name, sizeBytes: stat.size, modifiedAt: stat.mtime.toISOString() }
    })
    .sort((a, b) => compare(b.modifiedAt, a.modifiedAt))
  return { dir, files }
}
