import type {
  AttemptType,
  ContestResult,
  DifficultyLabel,
  MistakeId,
  Outcome,
  PatternId,
  PlatformId,
  RevisionStatus,
  Source,
} from "@cortex/shared"
import {
  type AnySQLiteColumn,
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core"

// Schema per IMPLEMENTATION.md §6. Column names are snake_case, TS fields camelCase.
// Day-level dates are local "YYYY-MM-DD" text; timestamps are ISO text.

const nowIso = () => new Date().toISOString()

const timestamps = {
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso).$onUpdateFn(nowIso),
}

export const contests = sqliteTable("contests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  platform: text("platform").$type<PlatformId>().notNull(),
  name: text("name").notNull(),
  url: text("url"),
  date: text("date").notNull(),
  isRated: integer("is_rated", { mode: "boolean" }).notNull().default(true),
  rank: integer("rank"),
  ratingBefore: integer("rating_before"),
  ratingAfter: integer("rating_after"),
  problemsTotal: integer("problems_total"),
  notesMd: text("notes_md").notNull().default(""),
  ...timestamps,
})

export const problems = sqliteTable(
  "problems",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    url: text("url").unique(),
    platform: text("platform").$type<PlatformId>().notNull(),
    externalId: text("external_id"),
    difficultyLabel: text("difficulty_label").$type<DifficultyLabel>(),
    rating: integer("rating"),
    source: text("source").$type<Source>().notNull().default("practice"),
    contestId: integer("contest_id").references((): AnySQLiteColumn => contests.id, {
      onDelete: "set null",
    }),
    contestResult: text("contest_result").$type<ContestResult>(),
    revisionStatus: text("revision_status").$type<RevisionStatus>().notNull().default("none"),
    boardPosition: real("board_position").notNull().default(0),
    revisionStatusChangedAt: text("revision_status_changed_at"),
    keyInsight: text("key_insight").notNull().default(""),
    notesMd: text("notes_md").notNull().default(""),
    isStarred: integer("is_starred", { mode: "boolean" }).notNull().default(false),
    firstSolvedOn: text("first_solved_on"),
    lastActivityOn: text("last_activity_on"),
    ...timestamps,
  },
  (t) => [
    index("problems_platform_idx").on(t.platform),
    index("problems_board_idx").on(t.revisionStatus, t.boardPosition),
    index("problems_first_solved_idx").on(t.firstSolvedOn),
    index("problems_last_activity_idx").on(t.lastActivityOn),
    index("problems_contest_idx").on(t.contestId),
  ]
)

export const problemPatterns = sqliteTable(
  "problem_patterns",
  {
    problemId: integer("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    patternId: text("pattern_id").$type<PatternId>().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.problemId, t.patternId] }),
    index("problem_patterns_pattern_idx").on(t.patternId),
  ]
)

export const problemTags = sqliteTable(
  "problem_tags",
  {
    problemId: integer("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
  },
  (t) => [primaryKey({ columns: [t.problemId, t.tag] }), index("problem_tags_tag_idx").on(t.tag)]
)

export const solutions = sqliteTable(
  "solutions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    problemId: integer("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    language: text("language").notNull().default("cpp"),
    timeComplexity: text("time_complexity").notNull().default(""),
    spaceComplexity: text("space_complexity").notNull().default(""),
    bodyMd: text("body_md").notNull().default(""),
    position: integer("position").notNull(),
    ...timestamps,
  },
  // Not in §6, but every read is "solutions of problem X in order" and the FK cascade needs it.
  (t) => [index("solutions_problem_idx").on(t.problemId, t.position)]
)

export const attempts = sqliteTable(
  "attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    problemId: integer("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    type: text("type").$type<AttemptType>().notNull(),
    outcome: text("outcome").$type<Outcome>(),
    date: text("date").notNull(),
    timeTakenMin: integer("time_taken_min"),
    notes: text("notes").notNull().default(""),
    createdAt: text("created_at").notNull().$defaultFn(nowIso),
  },
  (t) => [
    index("attempts_problem_date_idx").on(t.problemId, t.date),
    index("attempts_date_idx").on(t.date),
    index("attempts_type_idx").on(t.type),
  ]
)

export const attemptMistakes = sqliteTable(
  "attempt_mistakes",
  {
    attemptId: integer("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    mistakeId: text("mistake_id").$type<MistakeId>().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.attemptId, t.mistakeId] }),
    index("attempt_mistakes_mistake_idx").on(t.mistakeId),
  ]
)

export const todos = sqliteTable("todos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  done: integer("done", { mode: "boolean" }).notNull().default(false),
  doneAt: text("done_at"),
  position: real("position").notNull(),
  problemId: integer("problem_id").references(() => problems.id, { onDelete: "set null" }),
  ...timestamps,
})
