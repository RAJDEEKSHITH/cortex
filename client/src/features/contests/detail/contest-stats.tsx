import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import type { ContestDetail } from "@cortex/shared"
import { RatingDelta } from "@/components/common/rating-delta"

function Stat({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{children}</dd>
      {sub && <dd className="mt-0.5 text-xs text-muted-foreground tabular-nums">{sub}</dd>}
    </div>
  )
}

const Dash = () => <span className="text-muted-foreground/60">—</span>

/** Rank · rating before → after · Δ · solved X / total · upsolve progress. */
export function ContestStats({ contest }: { contest: ContestDetail }) {
  const { rank, ratingBefore, ratingAfter, ratingDelta, problemsTotal } = contest
  const leftover = contest.upsolved + contest.upsolvePending

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="Rank">{rank === null ? <Dash /> : `#${rank.toLocaleString()}`}</Stat>
      <Stat label="Rating" sub={contest.isRated ? undefined : "Unrated contest"}>
        {ratingBefore === null && ratingAfter === null ? (
          <Dash />
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span className="text-muted-foreground">{ratingBefore ?? "?"}</span>
            <ArrowRight aria-label="to" className="size-4 text-muted-foreground" />
            {ratingAfter ?? <span className="text-muted-foreground">?</span>}
          </span>
        )}
      </Stat>
      <Stat label="Change">
        {ratingDelta === null ? <Dash /> : <RatingDelta delta={ratingDelta} />}
      </Stat>
      <Stat
        label="Solved in contest"
        sub={
          leftover > 0
            ? `${contest.upsolved} of ${leftover} upsolved`
            : contest.problems.length > 0
              ? "Nothing left to upsolve"
              : undefined
        }
      >
        {contest.solvedInContest}
        {problemsTotal !== null && (
          <span className="text-base font-normal text-muted-foreground"> / {problemsTotal}</span>
        )}
      </Stat>
    </dl>
  )
}
