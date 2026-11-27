import { z } from "zod"
import { DIFFICULTY_LABELS, OUTCOMES, RATING_BUCKET_IDS, SOURCE_FILTERS } from "../constants/enums"
import { HEATMAP_MODES } from "../constants/heatmap"
import { PATTERN_CATEGORY_IDS } from "../constants/patterns"
import { DEFAULT_WINDOW, WINDOWS } from "../constants/windows"
import {
  dateRangeSchema,
  dateStrSchema,
  mistakeIdSchema,
  patternIdSchema,
  platformIdSchema,
  queryInt,
  queryIntDefault,
  sourceSchema,
} from "./common"

const count = z.number().int().nonnegative()

export const statsQuerySchema = z.object({
  window: z.enum(WINDOWS).default(DEFAULT_WINDOW),
  source: z.enum(SOURCE_FILTERS).default("all"),
})
export type StatsQueryInput = z.input<typeof statsQuerySchema>
export type StatsQuery = z.output<typeof statsQuerySchema>

// ── Summary ─────────────────────────────────────────────────────────────────

/** The windowed numbers — returned for the window and for the previous equal-length window. */
export const windowNumbersSchema = z.object({
  solved: count,
  newLogged: count,
  revisions: count,
  resolves: z.object({ total: count, succeeded: count }),
  activeDays: count,
  honesty: z.object({
    /** Share (0–1) of first solves that were solved alone; null when nothing was solved. */
    ratio: z.number().min(0).max(1).nullable(),
    byOutcome: z.record(z.enum(OUTCOMES), count),
  }),
  avgSolveMin: z.number().nullable(),
})
export type WindowNumbers = z.infer<typeof windowNumbersSchema>

export const statsSummarySchema = z.object({
  window: z.enum(WINDOWS),
  range: dateRangeSchema.nullable(),
  current: windowNumbersSchema,
  /** Null for `all`. */
  previousRange: dateRangeSchema.nullable(),
  previous: windowNumbersSchema.nullable(),
  currentStreak: count,
  longestStreak: count,
  boardCounts: z.object({ to_revise: count, revising: count, confident: count }),
  upsolvePending: count,
})
export type StatsSummary = z.infer<typeof statsSummarySchema>

// ── Heatmap ─────────────────────────────────────────────────────────────────

export const heatmapQuerySchema = z.object({
  mode: z.enum(HEATMAP_MODES).default("all"),
  /** Omit for the last 365 days ending today. */
  year: queryInt(1970, 9999),
})
export type HeatmapQueryInput = z.input<typeof heatmapQuerySchema>
export type HeatmapQuery = z.output<typeof heatmapQuerySchema>

export const heatmapDaySchema = z.object({
  date: dateStrSchema,
  count,
  level: z.literal([0, 1, 2, 3, 4]),
})
export type HeatmapDay = z.infer<typeof heatmapDaySchema>

export const heatmapResponseSchema = z.object({
  from: dateStrSchema,
  to: dateStrSchema,
  days: z.array(heatmapDaySchema),
  total: count,
  /** Years with any activity, newest first. */
  years: z.array(z.number().int()),
})
export type HeatmapResponse = z.infer<typeof heatmapResponseSchema>

// ── Breakdown, mistakes, weak patterns, recent ──────────────────────────────

export const breakdownSchema = z.object({
  byCategory: z.array(z.object({ categoryId: z.enum(PATTERN_CATEGORY_IDS), count })),
  byPattern: z.array(z.object({ patternId: patternIdSchema, count })),
  byDifficulty: z.array(z.object({ label: z.enum(DIFFICULTY_LABELS), count })),
  byRatingBucket: z.array(z.object({ bucket: z.enum(RATING_BUCKET_IDS), count })),
  byPlatform: z.array(z.object({ platform: platformIdSchema, count })),
  bySource: z.array(z.object({ source: sourceSchema, count })),
})
export type Breakdown = z.infer<typeof breakdownSchema>

export const OTHER_MISTAKES = "other"

export const mistakeStatSchema = z.object({
  /** Top 5 mistake ids, then `"other"` for the rest. */
  mistakeId: z.union([mistakeIdSchema, z.literal(OTHER_MISTAKES)]),
  count,
  lastOn: dateStrSchema,
})
export type MistakeStat = z.infer<typeof mistakeStatSchema>

export const weakPatternSchema = z.object({
  patternId: patternIdSchema,
  attempts: count,
  /** Share (0–1) of attempts that failed or needed help. */
  struggleRate: z.number().min(0).max(1),
})
export type WeakPattern = z.infer<typeof weakPatternSchema>

export const recentQuerySchema = z.object({ limit: queryIntDefault(1, 50, 10) })
export type RecentQuery = z.output<typeof recentQuerySchema>
