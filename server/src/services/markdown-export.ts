import fs from "node:fs"
import path from "node:path"
import {
  ATTEMPT_TYPE_LABELS,
  formatComplexity,
  MISTAKES,
  OUTCOME_LABELS,
  PATTERN_CATEGORY_BY_ID,
  PATTERNS,
  PLATFORM_BY_ID,
  type MarkdownExportResponse,
  type Mistake,
  type MistakeId,
  type Pattern,
  type PatternId,
} from "@cortex/shared"
import { asc } from "drizzle-orm"
import type { DbExecutor } from "../db/client"
import {
  attemptMistakes,
  attempts,
  problemPatterns,
  problems,
  problemTags,
  solutions,
} from "../db/schema"
import { fileStamp } from "../lib/dates"

type ProblemRow = typeof problems.$inferSelect
type SolutionRow = typeof solutions.$inferSelect
type AttemptRow = typeof attempts.$inferSelect & { mistakes: MistakeId[] }

interface ProblemExport {
  problem: ProblemRow
  patterns: PatternId[]
  tags: string[]
  solutions: SolutionRow[]
  attempts: AttemptRow[]
}

/** "Two Sum II — Input Array Is Sorted" → "two-sum-ii-input-array-is-sorted". */
export function slugify(title: string): string {
  const slug = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "")
  return slug || "problem"
}

// JSON strings are valid YAML double-quoted scalars, so no YAML library is needed.
const yaml = (value: string | number | null) =>
  value === null ? "null" : typeof value === "number" ? String(value) : JSON.stringify(value)
const yamlList = (values: string[]) => `[${values.map((v) => JSON.stringify(v)).join(", ")}]`

/** Table cells: one line, pipes escaped. */
const cell = (text: string) => text.replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|")

// Rows can hold ids a newer pattern / mistake list no longer has — print the raw id then.
function patternName(id: PatternId): string {
  const pattern: Pattern | undefined = PATTERNS[id]
  if (!pattern) return id
  return `${PATTERN_CATEGORY_BY_ID[pattern.categoryId].name} / ${pattern.name}`
}

function mistakeName(id: MistakeId): string {
  const mistake: Mistake | undefined = MISTAKES[id]
  return mistake?.name ?? id
}

export function renderProblemMarkdown({ problem: p, ...rest }: ProblemExport): string {
  const lines = [
    "---",
    `title: ${yaml(p.title)}`,
    `url: ${yaml(p.url)}`,
    `platform: ${yaml(PLATFORM_BY_ID[p.platform].name)}`,
    `difficulty: ${yaml(p.difficultyLabel)}`,
    `rating: ${yaml(p.rating)}`,
    `patterns: ${yamlList(rest.patterns.map(patternName))}`,
    `tags: ${yamlList(rest.tags)}`,
    `firstSolvedOn: ${yaml(p.firstSolvedOn)}`,
    `revisionStatus: ${yaml(p.revisionStatus)}`,
    "---",
    "",
    `# ${p.title}`,
    "",
  ]
  if (p.url) lines.push(`<${p.url}>`, "")

  lines.push("## Key insight", "", p.keyInsight.trim() || "_None yet._", "")
  lines.push("## Notes", "", p.notesMd.trim() || "_None yet._", "")

  lines.push("## Solutions", "")
  if (rest.solutions.length === 0) lines.push("_None yet._", "")
  for (const s of rest.solutions) {
    lines.push(`### ${s.title}`, "")
    const complexity = [
      s.timeComplexity && `**Time:** ${formatComplexity(s.timeComplexity)}`,
      s.spaceComplexity && `**Space:** ${formatComplexity(s.spaceComplexity)}`,
    ].filter(Boolean)
    if (complexity.length > 0) lines.push(complexity.join(" · "), "")
    if (s.bodyMd.trim()) lines.push(s.bodyMd.trim(), "")
  }

  lines.push("## History", "")
  if (rest.attempts.length === 0) {
    lines.push("_No attempts logged._", "")
  } else {
    lines.push("| Date | Type | Outcome | Time | Mistakes | Notes |", "|---|---|---|---|---|---|")
    for (const a of rest.attempts) {
      const row = [
        a.date,
        ATTEMPT_TYPE_LABELS[a.type],
        a.outcome ? OUTCOME_LABELS[a.outcome] : "",
        a.timeTakenMin === null ? "" : `${a.timeTakenMin} min`,
        a.mistakes.map(mistakeName).join(", "),
        a.notes,
      ]
      lines.push(`| ${row.map(cell).join(" | ")} |`)
    }
    lines.push("")
  }
  return lines.join("\n")
}

function groupBy<T, K>(rows: T[], key: (row: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const row of rows) {
    const list = map.get(key(row))
    if (list) list.push(row)
    else map.set(key(row), [row])
  }
  return map
}

function loadExports(db: DbExecutor): ProblemExport[] {
  const mistakesByAttempt = groupBy(db.select().from(attemptMistakes).all(), (m) => m.attemptId)
  const attemptRows = db
    .select()
    .from(attempts)
    .orderBy(asc(attempts.date), asc(attempts.id))
    .all()
    .map((a) => ({ ...a, mistakes: (mistakesByAttempt.get(a.id) ?? []).map((m) => m.mistakeId) }))
  const attemptsBy = groupBy(attemptRows, (a) => a.problemId)
  const patternsBy = groupBy(db.select().from(problemPatterns).all(), (r) => r.problemId)
  const tagsBy = groupBy(db.select().from(problemTags).all(), (r) => r.problemId)
  const solutionsBy = groupBy(
    db.select().from(solutions).orderBy(asc(solutions.position), asc(solutions.id)).all(),
    (s) => s.problemId
  )
  return db
    .select()
    .from(problems)
    .orderBy(asc(problems.id))
    .all()
    .map((problem) => ({
      problem,
      patterns: (patternsBy.get(problem.id) ?? []).map((r) => r.patternId),
      tags: (tagsBy.get(problem.id) ?? []).map((r) => r.tag),
      solutions: solutionsBy.get(problem.id) ?? [],
      attempts: attemptsBy.get(problem.id) ?? [],
    }))
}

/** A fresh folder per export: `cortex-md-YYYYMMDD-HHmm[-n]` (never overwrites an earlier one). */
function newExportDir(exportsDir: string, now: Date): string {
  const base = path.join(exportsDir, `cortex-md-${fileStamp(now)}`)
  let dir = base
  for (let n = 2; fs.existsSync(dir); n++) dir = `${base}-${n}`
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

/** `server/exports/cortex-md-…/<platform>/<id>-<slug>.md`, one file per problem. */
export function exportMarkdown(
  db: DbExecutor,
  exportsDir: string,
  now = new Date()
): MarkdownExportResponse {
  const dir = newExportDir(exportsDir, now)
  const items = loadExports(db)
  for (const item of items) {
    const folder = path.join(dir, item.problem.platform)
    fs.mkdirSync(folder, { recursive: true })
    const file = path.join(folder, `${item.problem.id}-${slugify(item.problem.title)}.md`)
    fs.writeFileSync(file, renderProblemMarkdown(item), "utf8")
  }
  return { path: dir, files: items.length }
}
