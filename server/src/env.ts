import path from "node:path"
import pkg from "../package.json" with { type: "json" }

// server/ package root, independent of the directory the process was started from.
export const SERVER_ROOT = path.join(import.meta.dirname, "..")

function readPort(raw: string | undefined, fallback: number): number {
  const port = Number(raw)
  return Number.isInteger(port) && port > 0 ? port : fallback
}

const dbPath = path.resolve(
  process.env.CORTEX_DB_PATH ?? path.join(SERVER_ROOT, "data", "cortex.db")
)

export const env = {
  port: readPort(process.env.PORT, 3001),
  dbPath,
  /** Next to the database (server/data/backups by default), so a custom DB path keeps its own backups. */
  backupsDir: path.join(path.dirname(dbPath), "backups"),
  exportsDir: path.join(SERVER_ROOT, "exports"),
  clientOrigin: "http://localhost:5173",
  version: pkg.version,
  isDev: process.env.NODE_ENV !== "production",
} as const
