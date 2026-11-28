import type { UseQueryResult } from "@tanstack/react-query"
import { Globe } from "lucide-react"
import { PLATFORM_BY_ID, type Breakdown } from "@cortex/shared"
import { BarList } from "@/features/stats/dashboard/bar-list"
import { DashCard } from "@/features/stats/dashboard/dash-card"

/** Problems first-solved in the window per platform. */
export function PlatformsCard({
  query,
  className,
}: {
  query: UseQueryResult<Breakdown>
  className?: string
}) {
  return (
    <DashCard
      title="Platforms"
      query={query}
      isEmpty={(data) => data.byPlatform.length === 0}
      empty={{ icon: Globe, title: "No solved problems in this window" }}
      className={className}
    >
      {(data) => (
        <BarList
          aria-label="Problems by platform"
          items={data.byPlatform.map((p) => ({
            key: p.platform,
            label: PLATFORM_BY_ID[p.platform].name,
            value: p.count,
          }))}
        />
      )}
    </DashCard>
  )
}
