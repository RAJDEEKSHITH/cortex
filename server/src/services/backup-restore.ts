import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type { ImportResponse } from "@cortex/shared"
import { openDb, type Db } from "../db/client"
import { runMigrations } from "../db/migrate"
import { badRequest, notFound } from "../lib/errors"
import { exportBackup, importBackup } from "./backup-json"
import { isBackupFileName } from "./backups"

/** Removes a SQLite file and its WAL/SHM side files. */
function removeDbFiles(file: string): void {
  for (const suffix of ["", "-wal", "-shm"]) fs.rmSync(`${file}${suffix}`, { force: true })
}

/**
 * Replaces all data with one of the automatic SQLite backups.
 *
 * The backup is read from a temporary copy brought up to the current schema first — a daily backup
 * is taken before that start's migrations, so it can be one migration behind. Its contents then go
 * through `importBackup`, so a restore gets the same pre-import safety copy, single transaction and
 * search-index rebuild as a JSON import (and can be undone by restoring that copy).
 */
export async function restoreBackup(
  db: Db,
  name: string,
  backupsDir: string,
  now = new Date()
): Promise<ImportResponse> {
  if (!isBackupFileName(name)) throw badRequest(`"${name}" isn't a Cortex backup file`)
  const source = path.join(backupsDir, name)
  if (!fs.existsSync(source)) throw notFound(`Backup ${name} not found`)

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "cortex-restore-"))
  const tempFile = path.join(tempDir, name)
  let data
  try {
    fs.copyFileSync(source, tempFile)
    const temp = openDb(tempFile)
    try {
      runMigrations(temp.db)
      data = exportBackup(temp.db, now)
    } finally {
      temp.sqlite.close()
    }
  } finally {
    removeDbFiles(tempFile)
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
  return importBackup(db, data, backupsDir, now)
}
