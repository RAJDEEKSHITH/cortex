import { ArrowRight, Columns3, PartyPopper } from "lucide-react"
import { Link } from "react-router-dom"
import { ATTEMPT_TYPE_LABELS, REVISION_STATUS_LABELS, type BoardColumn } from "@cortex/shared"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { Button } from "@/components/ui/button"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"
import type { ItemResult, SessionItem } from "./use-session"

interface SessionSummaryProps {
  queue: SessionItem[]
  results: Record<number, ItemResult>
  exitTo: string
}

function ColumnLabel({ column }: { column: BoardColumn }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("size-2 rounded-full", REVISION_DOT[column])} />
      {REVISION_STATUS_LABELS[column]}
    </span>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-3xl font-semibold tabular-nums", tone)}>{value}</p>
    </div>
  )
}

/** End screen: what was logged and where every card went. */
export function SessionSummary({ queue, results, exitTo }: SessionSummaryProps) {
  const all = queue.map((item) => ({ item, result: results[item.card.id] }))
  const attempts = all.flatMap(({ result }) => result?.attempts ?? [])
  const revisions = attempts.filter((a) => a.type === "revision").length
  const coded = attempts.length - revisions
  const confident = all.filter(({ result }) => result?.movedTo === "confident").length

  return (
    <div className="space-y-6 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
      <div className="text-center">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-easy/12 text-easy">
          <PartyPopper className="size-6" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">Session complete</h2>
        <p className="mt-1 text-muted-foreground">
          You went through {queue.length} problem{queue.length === 1 ? "" : "s"}.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Revisions logged" value={revisions} />
        <Stat label="Re-solves logged" value={coded} />
        <Stat label="Now confident" value={confident} tone="text-easy" />
      </div>

      <ul className="divide-y rounded-xl border bg-card">
        {all.map(({ item, result }) => (
          <li key={item.card.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
            <Link
              to={`/problems/${item.card.id}`}
              className="min-w-0 flex-1 truncate font-medium hover:text-primary"
            >
              {item.card.title}
            </Link>
            <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
              {result?.attempts.map((a, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {ATTEMPT_TYPE_LABELS[a.type]}
                  {a.outcome && <OutcomeBadge outcome={a.outcome} iconOnly />}
                </span>
              ))}
            </span>
            <span className="flex w-52 shrink-0 items-center justify-end gap-1.5 text-xs text-muted-foreground">
              <ColumnLabel column={item.from} />
              {result?.movedTo && result.movedTo !== item.from && (
                <>
                  <ArrowRight className="size-3" />
                  <span className="text-foreground">
                    <ColumnLabel column={result.movedTo} />
                  </span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-center">
        <Button nativeButton={false} render={<Link to={exitTo} />} className="gap-2">
          <Columns3 /> Back to board <ShortcutKbd id="global.escape" tone="inverse" />
        </Button>
      </div>
    </div>
  )
}
