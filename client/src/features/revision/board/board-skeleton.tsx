import { BOARD_COLUMNS } from "@cortex/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { BOARD_GRID } from "./board-model"

const CARDS_PER_COLUMN = [4, 3, 2]

export function BoardSkeleton() {
  return (
    <div aria-busy aria-label="Loading board" className={BOARD_GRID}>
      {BOARD_COLUMNS.map((column, col) => (
        <div key={column} className="flex flex-col">
          <div className="flex h-9 items-center gap-2 px-1.5">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-3.5 w-20" />
          </div>
          <div className="flex min-h-40 flex-col gap-2 rounded-2xl bg-muted/45 p-2">
            {Array.from({ length: CARDS_PER_COLUMN[col] ?? 2 }, (_, i) => (
              <div key={i} className="space-y-2.5 rounded-xl bg-card p-3 ring-1 ring-border">
                <Skeleton
                  className="h-3.5"
                  style={{ width: `${55 + ((i * 23 + col * 11) % 35)}%` }}
                />
                <div className="flex gap-1.5">
                  <Skeleton className="h-5 w-7" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
