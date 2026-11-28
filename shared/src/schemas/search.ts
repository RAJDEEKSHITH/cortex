import { z } from "zod"
import { difficultyLabelSchema, idSchema, platformIdSchema, queryIntDefault } from "./common"

/** Shorter queries use a plain title match: one-letter prefixes would match nearly everything. */
export const FTS_MIN_QUERY_LENGTH = 2

/**
 * Wrap matched words in `SearchResult.snippet`. Control characters never appear in normal text,
 * so the client can split on them without escaping.
 */
export const SNIPPET_MARK_START = "\u0002"
export const SNIPPET_MARK_END = "\u0003"

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1, "Type something to search").max(200),
  limit: queryIntDefault(1, 50, 10),
})
export type SearchQuery = z.output<typeof searchQuerySchema>

export const searchResultSchema = z.object({
  id: idSchema,
  title: z.string(),
  platform: platformIdSchema,
  /** The palette shows difficulty next to each hit. */
  difficultyLabel: difficultyLabelSchema.nullable(),
  rating: z.number().int().nullable(),
  /** Where it matched outside the title, hits wrapped in the snippet marks; "" for title-only hits. */
  snippet: z.string(),
})
export type SearchResult = z.infer<typeof searchResultSchema>
