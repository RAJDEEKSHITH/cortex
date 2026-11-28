import type { UseQueryResult } from "@tanstack/react-query"
import { Gauge } from "lucide-react"
import {
  DIFFICULTY_LABEL_NAMES,
  RATING_BUCKETS,
  type Breakdown,
  type DifficultyLabel,
} from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { DashCard } from "@/features/stats/dashboard/dash-card"
import { cn } from "@/lib/utils"

const LABEL_DOT: Record<DifficultyLabel, string> = {
  easy: "bg-easy",
  medium: "bg-medium",
  hard: "bg-hard",
}

const BUCKET_SHORT: Record<string, string> = Object.fromEntries(
  RATING_BUCKETS.map((b) => [b.id, b.min === null ? `<${(b.max ?? 0) + 1}` : String(b.min)])
)
const BUCKET_LABEL: Record<string, string> = Object.fromEntries(
  RATING_BUCKETS.map((b) => [b.id, b.label])
)

const total = (rows: { count: number }[]) => rows.reduce((sum, r) => sum + r.count, 0)
const plural = (n: number) => `${n} problem${n === 1 ? "" : "s"}`

/** Easy / Medium / Hard counts and rating-bucket columns for problems first-solved in the window. */
export function DifficultyCard({ query }: { query: UseQueryResult<Breakdown> }) {
  return (
    <DashCard
      title="Difficulty"
      query={query}
      isEmpty={(d) => total(d.byDifficulty) + total(d.byRatingBucket) === 0}
      empty={{ icon: Gauge, title: "No solved problems in this window" }}
    >
      {(data) => {
        const max = Math.max(1, ...data.byRatingBucket.map((b) => b.count))
        const rated = total(data.byRatingBucket)
        return (
          <div className="space-y-5">
            <dl className="grid grid-cols-3 gap-2">
              {data.byDifficulty.map(({ label, count }) => (
                <div key={label} className="rounded-lg bg-muted/60 px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span aria-hidden className={cn("size-1.5 rounded-full", LABEL_DOT[label])} />
                    {DIFFICULTY_LABEL_NAMES[label]}
                  </dt>
                  <dd className="mt-0.5 text-xl font-semibold tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="mb-2 flex items-baseline justify-between text-xs text-muted-foreground">
                <span>By rating</span>
                <span className="tabular-nums">
                  {rated === 0 ? "No rated problems" : `${rated} rated`}
                </span>
              </p>
              <ul aria-label="Problems by rating" className="grid grid-cols-9 items-end gap-1">
                {data.byRatingBucket.map(({ bucket, count }) => (
                  <li key={bucket} className="min-w-0">
                    <Hint content={`${BUCKET_LABEL[bucket]}: ${plural(count)}`}>
                      <div
                        tabIndex={0}
                        aria-label={`${BUCKET_LABEL[bucket]}: ${plural(count)}`}
                        className="group/col flex flex-col items-center gap-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="text-[11px] font-medium tabular-nums">
                          {count > 0 ? count : ""}
                        </span>
                        <span className="flex h-20 w-full items-end">
                          <span
                            className={cn(
                              "block w-full rounded-t-[4px] transition-opacity duration-150 group-hover/col:opacity-80",
                              count > 0 ? "bg-primary" : "bg-muted"
                            )}
                            style={{
                              height: count > 0 ? `${Math.max(6, (count / max) * 100)}%` : 2,
                            }}
                          />
                        </span>
                        <span className="w-full truncate text-center text-[10px] text-muted-foreground tabular-nums">
                          {BUCKET_SHORT[bucket]}
                        </span>
                      </div>
                    </Hint>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      }}
    </DashCard>
  )
}
