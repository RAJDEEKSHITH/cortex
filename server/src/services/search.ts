import { SNIPPET_MARK_END, SNIPPET_MARK_START, type SearchResult } from "@cortex/shared"
import { sql, type SQL } from "drizzle-orm"
import type { DbExecutor } from "../db/client"
import { logger } from "../lib/logger"

// `problems_fts` (migration 0001) is an FTS5 table with rowid = problems.id. The service layer keeps
// it in sync after writes (IMPLEMENTATION.md §6) — simpler than triggers across problems + solutions.

/** One row per problem; solutions are concatenated in display order. */
function indexRows(where: SQL): SQL {
  return sql`insert into problems_fts (rowid, title, key_insight, notes_md, solutions_text)
    select p.id, p.title, p.key_insight, p.notes_md,
      coalesce((select group_concat(t, char(10)) from (
        select s.title || char(10) || s.body_md as t from solutions s
        where s.problem_id = p.id order by s.position, s.id)), '')
    from problems p where ${where}`
}

/** Re-indexes one problem (or drops it from the index when it no longer exists). */
export function syncProblemSearch(db: DbExecutor, problemId: number): void {
  db.run(sql`delete from problems_fts where rowid = ${problemId}`)
  db.run(indexRows(sql`p.id = ${problemId}`))
}

export function rebuildSearchIndex(db: DbExecutor): void {
  db.run(sql`delete from problems_fts`)
  db.run(indexRows(sql`1`))
}

/** Startup check: rebuilds when the index and the problems table disagree on the row count. */
export function ensureSearchIndex(db: DbExecutor): void {
  const counts = db.get<{ problems: number; indexed: number }>(
    sql`select (select count(*) from problems) as problems, (select count(*) from problems_fts) as indexed`
  )
  if (counts.problems === counts.indexed) return
  rebuildSearchIndex(db)
  logger.info(`Search index rebuilt (${counts.problems} problems)`)
}

/**
 * FTS5 query for free text: every word must match, each as a prefix (`dijk` → Dijkstra).
 * Words are quoted, so FTS syntax typed by the user (`"`, `*`, `OR`, `NEAR`, `-`) is plain text.
 * Returns null when the text has no searchable word (e.g. only punctuation).
 */
export function toMatchQuery(text: string): string | null {
  const words = text.match(/[\p{L}\p{N}]+/gu)
  if (!words) return null
  return words.map((w) => `"${w}"*`).join(" ")
}

/** Problem ids matching the text, for the problems list `q` filter. */
export function ftsProblemIds(match: string): SQL {
  return sql`select rowid from problems_fts where problems_fts match ${match}`
}

// Title hits count most, then the key insight; notes and solutions are long, so weigh less.
const RANK = sql.raw(`bm25(problems_fts, 10.0, 5.0, 1.0, 1.0)`)
const SNIPPET_TOKENS = 14

function snippetOf(column: number): SQL {
  return sql`snippet(problems_fts, ${sql.raw(String(column))}, ${SNIPPET_MARK_START}, ${SNIPPET_MARK_END}, '…', ${sql.raw(String(SNIPPET_TOKENS))})`
}

/**
 * Snippets come from raw markdown; the palette shows one line of text, so drop fence lines,
 * heading / quote / list markers, emphasis and backticks, and collapse whitespace.
 * Math and identifiers (`a_i`, `x*y`) are left alone.
 */
export function cleanSnippet(snippet: string): string {
  return snippet
    .replace(/^\s*(```|~~~).*$/gm, " ")
    .replace(/^\s*(#{1,6}|>|[-*+]( \[[ xX]\])?|\d+\.)\s+/gm, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

interface SearchRow extends Omit<SearchResult, "snippet"> {
  insight: string
  notes: string
  solutions: string
}

/**
 * Ranked by BM25. `snippet` is where the text matched outside the title (key insight, then notes,
 * then solutions) with hits wrapped in the shared marks — empty when only the title matched,
 * since the title is shown anyway.
 */
export function searchProblems(db: DbExecutor, text: string, limit: number): SearchResult[] {
  const match = toMatchQuery(text)
  if (match === null) return []
  const rows = db.all<SearchRow>(sql`
    select p.id, p.title, p.platform, p.difficulty_label as difficultyLabel, p.rating,
      ${snippetOf(1)} as insight, ${snippetOf(2)} as notes, ${snippetOf(3)} as solutions
    from problems_fts join problems p on p.id = problems_fts.rowid
    where problems_fts match ${match}
    order by ${RANK}, p.id desc
    limit ${limit}`)
  return rows.map(({ insight, notes, solutions, ...row }) => {
    const hit = [insight, notes, solutions].find((s) => s.includes(SNIPPET_MARK_START))
    return { ...row, snippet: hit === undefined ? "" : cleanSnippet(hit) }
  })
}
