import type { UseQueryResult } from "@tanstack/react-query"
import { Bug } from "lucide-react"
import { formatRelative, MISTAKES, OTHER_MISTAKES, type MistakeStat } from "@cortex/shared"
import { BarList } from "@/features/stats/dashboard/bar-list"
import { DashCard } from "@/features/stats/dashboard/dash-card"

/** Top 5 mistakes (+ other) in the window: count, mini bar, when it last happened. */
export function MistakesCard({ query }: { query: UseQueryResult<MistakeStat[]> }) {
  return (
    <DashCard
      title="Top mistakes"
      query={query}
      isEmpty={(rows) => rows.length === 0}
      empty={{ icon: Bug, title: "No mistakes tagged in this window" }}
    >
      {(rows) => (
        <BarList
          aria-label="Top mistakes"
          barClassName="bg-hard"
          items={rows.map((m) => {
            const mistake = m.mistakeId === OTHER_MISTAKES ? null : MISTAKES[m.mistakeId]
            return {
              key: m.mistakeId,
              label: mistake?.name ?? "Other",
              value: m.count,
              meta: `last ${formatRelative(m.lastOn)}`,
              hint: mistake?.description ?? "Every other tagged mistake",
            }
          })}
        />
      )}
    </DashCard>
  )
}
