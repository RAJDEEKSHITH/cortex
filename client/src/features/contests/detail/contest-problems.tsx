import { Link } from "react-router-dom"
import { ListPlus, Plus } from "lucide-react"
import type { ProblemListItem } from "@cortex/shared"
import { ContestResultBadge } from "@/components/common/contest-result-badge"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { PatternChip } from "@/components/common/pattern-chip"
import { Button } from "@/components/ui/button"

interface ContestProblemsProps {
  problems: ProblemListItem[]
  onAdd: () => void
  onLogUpsolve: (problem: ProblemListItem) => void
}

/** The contest's problems with their result; pending ones get "Log upsolve". */
export function ContestProblems({ problems, onAdd, onLogUpsolve }: ContestProblemsProps) {
  return (
    <section aria-labelledby="contest-problems-title" className="space-y-3">
      <header className="flex items-center justify-between gap-2">
        <h2 id="contest-problems-title" className="font-medium">
          Problems
          {problems.length > 0 && (
            <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">
              {problems.length}
            </span>
          )}
        </h2>
        <Button size="sm" variant="outline" onClick={onAdd} className="gap-1.5">
          <Plus /> Add problem
        </Button>
      </header>

      {problems.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center">
          <ListPlus className="size-5 text-muted-foreground" />
          <p className="font-medium">No problems logged for this contest</p>
          <p className="max-w-sm text-muted-foreground">
            Add what you solved during the contest, and what you still want to upsolve.
          </p>
          <Button size="sm" onClick={onAdd} className="mt-2 gap-1.5">
            <Plus /> Add problem
          </Button>
        </div>
      ) : (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
          {problems.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
              <OutcomeBadge outcome={p.firstOutcome} iconOnly />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                  <Link
                    to={`/problems/${p.id}`}
                    className="truncate font-medium rounded-sm outline-none hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {p.title}
                  </Link>
                  <DifficultyBadge
                    platform={p.platform}
                    difficultyLabel={p.difficultyLabel}
                    rating={p.rating}
                  />
                </div>
                {p.patterns.length > 0 && (
                  <div className="mt-1 flex min-w-0 items-center gap-1">
                    {p.patterns.slice(0, 3).map((pattern) => (
                      <PatternChip
                        key={pattern}
                        pattern={pattern}
                        showCategory={false}
                        className="max-w-44"
                      />
                    ))}
                  </div>
                )}
              </div>
              {p.contestResult && <ContestResultBadge result={p.contestResult} />}
              {p.contestResult === "upsolve_pending" && (
                <Button size="sm" variant="outline" onClick={() => onLogUpsolve(p)}>
                  Log upsolve
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
