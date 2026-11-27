import {
  isPatternCategoryId,
  isPatternId,
  PATTERN_CATEGORY_BY_ID,
  type PatternId,
} from "@cortex/shared"
import { inArray, sql, type SQL } from "drizzle-orm"

/**
 * `problems.id`, table-qualified. Drizzle renders `${problems.id}` as a bare `"id"` in a
 * single-table select, which binds to the *inner* table inside a correlated subquery.
 */
export const PROBLEM_ID = sql.raw(`"problems"."id"`)

/** Pattern filter values are pattern ids or category ids; a category stands for all its patterns. */
export function expandPatternFilter(values: readonly string[]): PatternId[] {
  const out = new Set<PatternId>()
  for (const value of values) {
    if (isPatternCategoryId(value)) {
      for (const id of PATTERN_CATEGORY_BY_ID[value].patternIds) out.add(id)
    } else if (isPatternId(value)) {
      out.add(value)
    }
  }
  return [...out]
}

/** Problems having any of the given patterns (or patterns of the given categories). */
export function hasAnyPattern(values: readonly string[]): SQL {
  const ids = inArray(sql`pp.pattern_id`, expandPatternFilter(values))
  return sql`exists (select 1 from problem_patterns pp where pp.problem_id = ${PROBLEM_ID} and ${ids})`
}

/** `%text%` for LIKE with `escape '\'`, so `%` and `_` typed by the user match literally. */
export function containsPattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`
}
