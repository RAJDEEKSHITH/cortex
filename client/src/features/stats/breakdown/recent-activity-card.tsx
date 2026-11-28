import { Link } from "react-router-dom"
import { Activity } from "lucide-react"
import { ATTEMPT_TYPE_LABELS } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { PlatformBadge } from "@/components/common/platform-badge"
import { Button } from "@/components/ui/button"
import { AttemptTypeIcon } from "@/features/attempts/attempt-type-icon"
import { useOpenQuickAdd } from "@/features/problems/quick-add/quick-add-context"
import { DashCard } from "@/features/stats/dashboard/dash-card"
import { useRecentAttempts } from "@/features/stats/hooks/use-stats"

/** The last 10 attempts across all problems (not windowed). */
export function RecentActivityCard({ className }: { className?: string }) {
  const query = useRecentAttempts(10)
  const openQuickAdd = useOpenQuickAdd()

  return (
    <DashCard
      title="Recent activity"
      query={query}
      isEmpty={(rows) => rows.length === 0}
      empty={{
        icon: Activity,
        title: "Nothing logged yet",
        action: (
          <Button variant="outline" size="sm" onClick={() => openQuickAdd()}>
            Log a problem
          </Button>
        ),
      }}
      className={className}
    >
      {(rows) => (
        <ol className="-mx-2">
          {rows.map((attempt) => (
            <li key={attempt.id}>
              <Link
                to={`/problems/${attempt.problem.id}`}
                className="flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <AttemptTypeIcon type={attempt.type} className="size-6" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{attempt.problem.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {ATTEMPT_TYPE_LABELS[attempt.type]}
                    {attempt.timeTakenMin !== null && ` · ${attempt.timeTakenMin} min`}
                  </span>
                </span>
                <PlatformBadge platform={attempt.problem.platform} />
                {attempt.outcome ? (
                  <OutcomeBadge outcome={attempt.outcome} iconOnly />
                ) : (
                  <span aria-hidden className="size-4" />
                )}
                <DateText
                  value={attempt.date}
                  className="w-16 text-right text-xs text-muted-foreground"
                />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </DashCard>
  )
}
