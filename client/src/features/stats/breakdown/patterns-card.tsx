import { useState } from "react"
import { ArrowLeft, Shapes } from "lucide-react"
import {
  PATTERN_CATEGORY_BY_ID,
  PATTERNS,
  type Breakdown,
  type PatternCategoryId,
} from "@cortex/shared"
import type { UseQueryResult } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { BarList } from "@/features/stats/dashboard/bar-list"
import { DashCard } from "@/features/stats/dashboard/dash-card"

const COLLAPSED_ROWS = 8

/** Problems first-solved in the window by pattern category; a bar drills into its patterns. */
export function PatternsCard({ query }: { query: UseQueryResult<Breakdown> }) {
  const [category, setCategory] = useState<PatternCategoryId | null>(null)
  const [showAll, setShowAll] = useState(false)
  // A drill-down whose category has nothing in the current window/source falls back to the list.
  const present = query.data?.byCategory.some((c) => c.categoryId === category) ?? false
  const open = category && present ? PATTERN_CATEGORY_BY_ID[category] : null

  return (
    <DashCard
      title={open ? open.name : "Patterns"}
      action={
        open && (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setCategory(null)}
            className="gap-1 text-muted-foreground"
          >
            <ArrowLeft /> All categories
          </Button>
        )
      }
      query={query}
      isEmpty={(data) => data.byCategory.length === 0}
      empty={{ icon: Shapes, title: "No solved problems in this window" }}
    >
      {(data) => {
        if (open) {
          const items = data.byPattern
            .filter((p) => PATTERNS[p.patternId].categoryId === open.id)
            .map((p) => ({ key: p.patternId, label: PATTERNS[p.patternId].name, value: p.count }))
          return (
            <div key={open.id} className="motion-safe:animate-in motion-safe:fade-in-0">
              <BarList aria-label={`${open.name} patterns`} items={items} />
            </div>
          )
        }
        const all = data.byCategory.map((c) => ({
          key: c.categoryId,
          label: PATTERN_CATEGORY_BY_ID[c.categoryId].name,
          value: c.count,
          onClick: () => setCategory(c.categoryId),
          actionLabel: `${PATTERN_CATEGORY_BY_ID[c.categoryId].name}: ${c.count} — show patterns`,
        }))
        const hidden = all.length - COLLAPSED_ROWS
        const items = showAll || hidden <= 0 ? all : all.slice(0, COLLAPSED_ROWS)
        // Bars share one scale so the collapsed list doesn't rescale when expanded.
        const max = Math.max(1, ...all.map((i) => i.value))
        return (
          <>
            <BarList aria-label="Pattern categories" items={items} max={max} />
            {hidden > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setShowAll((v) => !v)}
                className="mt-2 text-muted-foreground"
              >
                {showAll ? "Show less" : `Show ${hidden} more`}
              </Button>
            )}
          </>
        )
      }}
    </DashCard>
  )
}
