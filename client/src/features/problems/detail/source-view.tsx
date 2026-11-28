import { Trophy } from "lucide-react"
import { Link } from "react-router-dom"
import { CONTEST_RESULT_LABELS, type ProblemDetail } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"

/** Read-only source: "Practice", or the linked contest + result. */
export function SourceView({ problem }: { problem: ProblemDetail }) {
  if (problem.source === "practice") return <p className="text-[13px]">Practice</p>
  return (
    <div className="space-y-1 text-[13px]">
      {problem.contest ? (
        <Link
          to={`/contests/${problem.contest.id}`}
          className="group/contest flex items-start gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Trophy className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0">
            <span className="block font-medium group-hover/contest:underline">
              {problem.contest.name}
            </span>
            <DateText value={problem.contest.date} className="text-xs text-muted-foreground" />
          </span>
        </Link>
      ) : (
        <p>
          Contest <span className="text-muted-foreground">— not linked</span>
        </p>
      )}
      {problem.contestResult && (
        <p className="text-xs text-muted-foreground">
          {CONTEST_RESULT_LABELS[problem.contestResult]}
        </p>
      )}
    </div>
  )
}
