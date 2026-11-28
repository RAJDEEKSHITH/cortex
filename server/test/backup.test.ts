import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { backupSchema, type Backup } from "@cortex/shared"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import type { Db } from "../src/db/client"
import { insertSeedData } from "../src/db/seed"
import { AppError } from "../src/lib/errors"
import { clearAllData, exportBackup, importBackup } from "../src/services/backup-json"
import { restoreBackup } from "../src/services/backup-restore"
import {
  backupBeforeImport,
  ensureDailyBackup,
  KEEP_BACKUPS,
  pruneBackups,
} from "../src/services/backups"
import { exportMarkdown, slugify } from "../src/services/markdown-export"
import { searchProblems } from "../src/services/search"
import { createTestDb } from "./test-db"

let db: Db
let dir: string

/** Backup minus the export time, through JSON like a real file. */
const snapshot = (source: Db): Omit<Backup, "exportedAt"> => {
  const { exportedAt: _, ...rest } = JSON.parse(JSON.stringify(exportBackup(source))) as Backup
  return rest
}

beforeEach(() => {
  db = createTestDb()
  db.transaction((tx) => insertSeedData(tx))
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "cortex-backup-test-"))
})

afterEach(() => {
  db.$client.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

describe("JSON backup", () => {
  it("export passes the shared schema and covers every table", () => {
    const dump = backupSchema.parse(JSON.parse(JSON.stringify(exportBackup(db))))
    for (const key of [
      "problems",
      "problemPatterns",
      "problemTags",
      "solutions",
      "attempts",
      "attemptMistakes",
      "contests",
      "todos",
    ] as const) {
      expect(dump[key].length, key).toBeGreaterThan(0)
    }
  })

  it("round-trips into an empty database unchanged, with a pre-import copy and a fresh index", async () => {
    const before = snapshot(db)
    const target = createTestDb()
    const result = await importBackup(
      target,
      backupSchema.parse({ ...before, exportedAt: "x" }),
      dir
    )

    expect(snapshot(target)).toEqual(before)
    expect(result.imported.problems).toBe(before.problems.length)
    expect(fs.readdirSync(dir).filter((f) => f.startsWith("cortex-pre-import-"))).toHaveLength(1)
    expect(searchProblems(target, "bananas", 5).length).toBeGreaterThan(0)
    target.$client.close()
  })

  it("replaces existing data instead of merging", async () => {
    const dump = exportBackup(db)
    const smaller = { ...dump, problems: [], problemPatterns: [], problemTags: [] }
    const result = await importBackup(
      db,
      { ...smaller, solutions: [], attempts: [], attemptMistakes: [], todos: [] },
      dir
    )
    expect(result.imported.problems).toBe(0)
    expect(exportBackup(db).problems).toHaveLength(0)
    expect(exportBackup(db).contests).toHaveLength(dump.contests.length)
  })

  it("rejects a dump with broken references and leaves the data untouched", async () => {
    const before = snapshot(db)
    const dump = exportBackup(db)
    const broken = { ...dump, solutions: [{ ...dump.solutions[0]!, problemId: 999_999 }] }

    await expect(importBackup(db, broken, dir)).rejects.toBeInstanceOf(AppError)
    expect(snapshot(db)).toEqual(before)
  })
})

describe("SQLite backups", () => {
  it("writes today's backup once and keeps the newest 14 daily files", async () => {
    for (let day = 1; day <= 20; day++) {
      fs.writeFileSync(path.join(dir, `cortex-2026-01-${String(day).padStart(2, "0")}.db`), "")
    }
    fs.writeFileSync(path.join(dir, "notes.txt"), "not a backup")

    await ensureDailyBackup(db, dir, "2026-02-01")
    await ensureDailyBackup(db, dir, "2026-02-01")

    const daily = fs.readdirSync(dir).filter((f) => /^cortex-\d{4}-\d{2}-\d{2}\.db$/.test(f))
    expect(daily).toHaveLength(KEEP_BACKUPS)
    expect(daily).toContain("cortex-2026-02-01.db")
    expect(daily).not.toContain("cortex-2026-01-07.db")
    expect(fs.existsSync(path.join(dir, "notes.txt"))).toBe(true)
    expect(fs.statSync(path.join(dir, "cortex-2026-02-01.db")).size).toBeGreaterThan(0)
  })

  it("never overwrites a pre-import copy taken in the same second", async () => {
    const now = new Date(2026, 10, 28, 14, 5, 9)
    await backupBeforeImport(db, dir, now)
    await backupBeforeImport(db, dir, now)
    expect(fs.readdirSync(dir).sort()).toEqual([
      "cortex-pre-import-20261128-140509-2.db",
      "cortex-pre-import-20261128-140509.db",
    ])
  })

  it("prunes same-second pre-import copies in creation order", () => {
    const names = ["cortex-pre-import-20261128-140509.db", "cortex-pre-import-20261128-140509-2.db"]
    for (const name of names) fs.writeFileSync(path.join(dir, name), "")
    expect(pruneBackups(dir, /^cortex-pre-import-.*\.db$/, 1)).toEqual([names[0]])
  })

  it("prunes nothing when under the limit", () => {
    fs.writeFileSync(path.join(dir, "cortex-2026-01-01.db"), "")
    expect(pruneBackups(dir, /^cortex-\d{4}-\d{2}-\d{2}\.db$/)).toEqual([])
  })
})

describe("Restore from a SQLite backup", () => {
  it("brings back the backed-up data and keeps a safety copy of what it replaced", async () => {
    const before = snapshot(db)
    await ensureDailyBackup(db, dir, "2026-11-27")
    db.transaction((tx) => clearAllData(tx))

    const result = await restoreBackup(db, "cortex-2026-11-27.db", dir)

    expect(result.imported.problems).toBe(before.problems.length)
    expect(snapshot(db)).toEqual(before)
    expect(fs.readdirSync(dir).filter((f) => f.startsWith("cortex-pre-import-"))).toHaveLength(1)
    expect(searchProblems(db, "bananas", 5).length).toBeGreaterThan(0)
  })

  it("only accepts backup file names from the folder", async () => {
    const before = snapshot(db)
    for (const name of ["../cortex.db", "notes.txt", "cortex-2026-11-27.db.bak"]) {
      await expect(restoreBackup(db, name, dir)).rejects.toMatchObject({ status: 400 })
    }
    await expect(restoreBackup(db, "cortex-2026-01-01.db", dir)).rejects.toMatchObject({
      status: 404,
    })
    expect(snapshot(db)).toEqual(before)
  })
})

describe("Markdown export", () => {
  it("slugifies titles for file names", () => {
    expect(slugify("Two Sum II — Input Array Is Sorted")).toBe("two-sum-ii-input-array-is-sorted")
    expect(slugify("A + B")).toBe("a-b")
    expect(slugify("???")).toBe("problem")
  })

  it("writes one file per problem under its platform folder", () => {
    const now = new Date(2026, 10, 28, 14, 5)
    const first = exportMarkdown(db, dir, now)
    const second = exportMarkdown(db, dir, now)

    expect(path.basename(first.path)).toBe("cortex-md-20261128-1405")
    expect(path.basename(second.path)).toBe("cortex-md-20261128-1405-2")
    const files = fs.readdirSync(first.path, { recursive: true, encoding: "utf8" })
    expect(files.filter((f) => f.endsWith(".md"))).toHaveLength(first.files)

    const koko = files.find((f) => f.includes("koko-eating-bananas"))
    expect(koko).toBeDefined()
    const text = fs.readFileSync(path.join(first.path, koko ?? ""), "utf8")
    expect(text).toMatch(/^---\ntitle: "Koko Eating Bananas"\n/)
    expect(text).toContain("## Key insight")
    expect(text).toContain("| Date | Type | Outcome | Time | Mistakes | Notes |")
  })
})
