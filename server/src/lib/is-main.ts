import path from "node:path"
import { fileURLToPath } from "node:url"

/** True when the module at `moduleUrl` is the script being run (`tsx src/db/migrate.ts`). */
export function isMainModule(moduleUrl: string): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  const a = path.resolve(entry)
  const b = fileURLToPath(moduleUrl)
  // Windows paths are case-insensitive (drive letters especially).
  return process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b
}
