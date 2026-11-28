import { Link } from "react-router-dom"
import type { UseQueryResult } from "@tanstack/react-query"
import { ArrowRight, Swords } from "lucide-react"
import { BOARD_COLUMNS, REVISION_STATUS_LABELS, type StatsSummary } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import { DashCard } from "@/features/stats/dashboard/dash-card"
import { REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"

/** Board column counts with a way to the board, and how many contest problems await an upsolve. */
export function BoardSummaryCard({ query }: { query: UseQueryResult<StatsSummary> }) {
  return (
    <DashCard
      title="Revision board"
      action={
        <Button
          variant="ghost"
          size="xs"
          nativeButton={false}
          render={<Link to="/revision" />}
          className="gap-1 text-muted-foreground"
        >
          Open board <ArrowRight />
        </Button>
      }
      query={query}
      isEmpty={() => false}
      skeletonRows={2}
    >
      {(summary) => (
        <div className="space-y-3">
          <dl className="grid grid-cols-3 gap-2">
            {BOARD_COLUMNS.map((column) => (
              <div key={column} className="rounded-lg bg-muted/60 px-3 py-2">
                <dt className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <span
                    aria-hidden
                    className={cn("size-1.5 shrink-0 rounded-full", REVISION_DOT[column])}
                  />
                  {REVISION_STATUS_LABELS[column]}
                </dt>
                <dd className="mt-0.5 text-xl font-semibold tabular-nums">
                  {summary.boardCounts[column]}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            to="/contests"
            className="flex items-center gap-3 rounded-lg px-3 py-2 ring-1 ring-border transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Swords aria-hidden className="size-4 text-muted-foreground" />
            <span className="flex-1 text-sm">Upsolve pending</span>
            <span
              className={cn(
                "text-lg font-semibold tabular-nums",
                summary.upsolvePending === 0 && "text-muted-foreground"
              )}
            >
              {summary.upsolvePending}
            </span>
            <ArrowRight aria-hidden className="size-3.5 text-muted-foreground" />
          </Link>
        </div>
      )}
    </DashCard>
  )
}
