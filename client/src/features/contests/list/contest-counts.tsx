import type { ContestListItem } from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { cn } from "@/lib/utils"

type Counts = Pick<
  ContestListItem,
  "solvedInContest" | "upsolved" | "upsolvePending" | "problemsTotal"
>

/** "4/6 · +1 · 2 left": solved in contest (of total), upsolved, still pending. */
export function ContestCounts({ contest, className }: { contest: Counts; className?: string }) {
  const { solvedInContest, upsolved, upsolvePending, problemsTotal } = contest
  return (
    <span className={cn("inline-flex items-center gap-3 text-xs tabular-nums", className)}>
      <Hint content={`Solved in contest${problemsTotal === null ? "" : ` of ${problemsTotal}`}`}>
        <span className="font-medium text-foreground">
          {solvedInContest}
          {problemsTotal !== null && (
            <span className="font-normal text-muted-foreground">/{problemsTotal}</span>
          )}
        </span>
      </Hint>
      <Hint content="Upsolved after the contest">
        <span className={upsolved > 0 ? "text-primary" : "text-muted-foreground/60"}>
          +{upsolved}
        </span>
      </Hint>
      <Hint content="Upsolve pending">
        <span className={upsolvePending > 0 ? "text-medium" : "text-muted-foreground/60"}>
          {upsolvePending} left
        </span>
      </Hint>
    </span>
  )
}
