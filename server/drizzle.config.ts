import { defineConfig } from "drizzle-kit"

// drizzle-kit loads this file as CommonJS, so it can't import src/env.ts (import.meta, JSON
// import attributes). Same default as env.ts; drizzle-kit always runs from server/.
const dbPath = process.env.CORTEX_DB_PATH ?? "./data/cortex.db"

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: dbPath },
  strict: true,
  verbose: true,
})
