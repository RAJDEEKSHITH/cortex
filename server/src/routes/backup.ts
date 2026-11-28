import { backupRestoreParamsSchema, backupSchema, todayLocal } from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import { exportBackup, importBackup } from "../services/backup-json"
import { restoreBackup } from "../services/backup-restore"
import { listBackups } from "../services/backups"
import { exportMarkdown } from "../services/markdown-export"

export interface BackupDirs {
  backupsDir: string
  exportsDir: string
}

export function backupRouter(db: Db, { backupsDir, exportsDir }: BackupDirs): Router {
  const r = Router()

  r.get("/export/json", (_req, res) => {
    res.attachment(`cortex-backup-${todayLocal()}.json`)
    res.json(exportBackup(db))
  })

  r.post("/import/json", validate({ body: backupSchema }), async (req, res) => {
    res.json(await importBackup(db, req.body, backupsDir))
  })

  r.post("/export/markdown", (_req, res) => {
    res.json(exportMarkdown(db, exportsDir))
  })

  r.get("/backups", (_req, res) => {
    res.json(listBackups(backupsDir))
  })

  r.post(
    "/backups/:name/restore",
    validate({ params: backupRestoreParamsSchema }),
    async (req, res) => {
      res.json(await restoreBackup(db, req.params.name, backupsDir))
    }
  )

  return r
}
