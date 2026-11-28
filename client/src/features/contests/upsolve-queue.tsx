import { useState } from "react"
import { Link } from "react-router-dom"
import { PartyPopper } from "lucide-react"
import type { UpsolveItem } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { ErrorState } from "@/components/common/error-state"
import { PlatformBadge } from "@/components/common/platform-badge"
import { SkeletonList } from "@/components/common/skeleton-list"
import { Button } from "@/components/ui/button"
import { LogAttemptDialog } from "@/features/attempts/log-attempt-dialog"
import { errorMessage } from "@/lib/api"
import { useUpsolveQueue } from "./hooks/use-contests"

/** Pending contest problems, oldest contest first (§9.11); logging a solve moves one out. */
export function UpsolveQueue() {
  const queue = useUpsolveQueue()
  const [logging, setLogging] = useState<UpsolveItem | null>(null)

  return (
    <section
      aria-labelledby="upsolve-title"
      className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="upsolve-title" className="font-medium">
          Upsolve queue
        </h2>
        {queue.data && queue.data.length > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {queue.data.length} pending
          </span>
        )}
      </header>

      {queue.isPending ? (
        <SkeletonList rows={3} rowClassName="px-0" />
      ) : queue.isError ? (
        <ErrorState
          title="Couldn't load the queue"
          message={errorMessage(queue.error)}
          onRetry={() => void queue.refetch()}
        />
      ) : queue.data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
          <PartyPopper className="size-5" />
          <p className="text-[13px]">Nothing left to upsolve.</p>
          <p className="max-w-56 text-xs">
            Contest problems marked “Upsolve pending” show up here.
          </p>
        </div>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {queue.data.map((item) => (
            <li
              key={item.id}
              className="group/upsolve flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/60"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <PlatformBadge platform={item.platform} />
                  <DifficultyBadge
                    platform={item.platform}
                    difficultyLabel={item.difficultyLabel}
                    rating={item.rating}
                  />
                  <Link
                    to={`/problems/${item.id}`}
                    className="truncate text-[13px] font-medium rounded-sm outline-none hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {item.title}
                  </Link>
                </div>
                <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <Link
                    to={`/contests/${item.contest.id}`}
                    className="truncate rounded-sm outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {item.contest.name}
                  </Link>
                  <span aria-hidden>·</span>
                  <DateText value={item.contest.date} className="shrink-0" />
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setLogging(item)}>
                Log upsolve
              </Button>
            </li>
          ))}
        </ul>
      )}

      <LogAttemptDialog problem={logging} onClose={() => setLogging(null)} />
    </section>
  )
}
