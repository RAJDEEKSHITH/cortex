import type { UseQueryResult } from "@tanstack/react-query"
import { TrendingDown } from "lucide-react"
import { PATTERN_CATEGORY_BY_ID, PATTERNS, type WeakPattern } from "@cortex/shared"
import { BarList } from "@/features/stats/dashboard/bar-list"
import { DashCard } from "@/features/stats/dashboard/dash-card"

/** Patterns that most often needed help or failed (all time, ≥ 3 attempts). */
export function WeakPatternsCard({ query }: { query: UseQueryResult<WeakPattern[]> }) {
  return (
    <DashCard
      title="Weak patterns"
      action={<span className="text-xs text-muted-foreground">All time</span>}
      query={query}
      isEmpty={(rows) => rows.length === 0}
      empty={{ icon: TrendingDown, title: "No struggles yet (needs 3+ attempts per pattern)" }}
    >
      {(rows) => (
        <BarList
          aria-label="Weak patterns"
          barClassName="bg-medium"
          max={1}
          items={rows.map((w) => {
            const pattern = PATTERNS[w.patternId]
            const category = PATTERN_CATEGORY_BY_ID[pattern.categoryId].name
            const rate = Math.round(w.struggleRate * 100)
            return {
              key: w.patternId,
              label: pattern.name,
              value: w.struggleRate,
              display: `${rate}%`,
              meta: `of ${w.attempts}`,
              hint: `${category} · ${pattern.name}: ${rate}% of ${w.attempts} attempts failed or needed help`,
            }
          })}
        />
      )}
    </DashCard>
  )
}
