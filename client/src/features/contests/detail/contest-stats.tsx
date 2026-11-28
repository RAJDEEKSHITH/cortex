import type { ReactNode } from "react"
import type { ContestDetail } from "@cortex/shared"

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

/** Rank · solved X / total · upsolve progress. */
export function ContestStats({ contest }: { contest: ContestDetail }) {
  const { rank, problemsTotal, upsolved, upsolvePending } = contest
  const leftover = upsolved + upsolvePending

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
      <Stat label="Rank" sub={contest.isRated ? undefined : "Unrated contest"}>
        {rank === null ? <Dash /> : `#${rank.toLocaleString()}`}
      </Stat>
      <Stat label="Solved in contest">
        {contest.solvedInContest}
        {problemsTotal !== null && (
          <span className="text-base font-normal text-muted-foreground"> / {problemsTotal}</span>
        )}
      </Stat>
      <Stat
        label="Upsolved"
        sub={
          leftover === 0
            ? undefined
            : upsolvePending > 0
              ? `${upsolvePending} still pending`
              : "Nothing left to upsolve"
        }
      >
        {leftover === 0 ? (
          <Dash />
        ) : (
          <>
            {upsolved}
            <span className="text-base font-normal text-muted-foreground"> / {leftover}</span>
          </>
        )}
      </Stat>
    </dl>
  )
}
