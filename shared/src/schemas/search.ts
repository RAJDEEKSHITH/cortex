import { z } from "zod"
import { difficultyLabelSchema, idSchema, platformIdSchema, queryIntDefault } from "./common"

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
  snippet: z.string(),
})
export type SearchResult = z.infer<typeof searchResultSchema>
