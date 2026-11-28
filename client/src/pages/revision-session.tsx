import { useEffect, useMemo, useState } from "react"
import { Columns3 } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { todayLocal, type BoardColumn } from "@cortex/shared"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { Button } from "@/components/ui/button"
import { useCreateAttempt } from "@/features/attempts/hooks/use-attempt-mutations"
import { LogAttemptDialog } from "@/features/attempts/log-attempt-dialog"
import type { LogAttemptTarget } from "@/features/attempts/log-attempt-form"
import { useProblem } from "@/features/problems/hooks/use-problems"
import { parseBoardFilters } from "@/features/revision/board/use-board-filters"
import { useBoard, useMoveRevision } from "@/features/revision/hooks/use-revision"
import { SessionActions } from "@/features/revision/session/session-actions"
import { SessionProblem } from "@/features/revision/session/session-problem"
import { SessionSkeleton } from "@/features/revision/session/session-skeleton"
import { SessionSummary } from "@/features/revision/session/session-summary"
import { SessionTopBar } from "@/features/revision/session/session-top-bar"
import { SECTION_COUNT, useSession } from "@/features/revision/session/use-session"
import { useShortcut, useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { errorMessage } from "@/lib/api"
import { toQueryString } from "@/lib/query-string"

function parseStart(params: URLSearchParams): number | null {
  const id = Number(params.get("start"))
  return Number.isInteger(id) && id > 0 ? id : null
}

// Focus mode (§9.10): rendered outside the app shell (no sidebar / top bar).
export function RevisionSessionPage() {
  useShortcutScope("revision-session")
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const filters = useMemo(() => parseBoardFilters(params), [params])
  const [startId] = useState(() => parseStart(params))
  const boardUrl = `/revision${toQueryString(filters)}`

  const board = useBoard(filters)
  const session = useSession(board.data, startId)
  const { current, next } = session
  const currentId = current?.card.id ?? 0
  const detail = useProblem(currentId, { enabled: current !== undefined })
  // Warm the next problem's details so reveals are instant.
  useProblem(next?.card.id ?? 0, { enabled: next !== undefined })

  const move = useMoveRevision()
  const logRevision = useCreateAttempt(currentId)
  const [resolveFor, setResolveFor] = useState<LogAttemptTarget | null>(null)

  const attempts = current ? session.resultOf(currentId).attempts : []
  const revisionLogged = attempts.some((a) => a.type === "revision")
  const resolveLogged = attempts.some((a) => a.type !== "revision")

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [session.index])

  function onLogRevision() {
    if (!current || revisionLogged || logRevision.isPending) return
    const { id, title } = current.card
    logRevision.mutate(
      { type: "revision", date: todayLocal() },
      {
        onSuccess: () => {
          session.recordAttempt(id, { type: "revision", outcome: null })
          toast.success("Revision logged", { description: title })
        },
      }
    )
  }

  function onLogResolve() {
    if (!current || !detail.data) return
    setResolveFor({
      id: current.card.id,
      title: current.card.title,
      firstSolvedOn: detail.data.firstSolvedOn,
      revisionStatus: current.from,
    })
  }

  function onMove(column: BoardColumn) {
    if (!current) return
    if (column !== current.from) move.mutate({ problemId: current.card.id, status: column })
    session.finish(current.card.id, column)
  }

  function onOpenLink() {
    if (!current?.card.url) return void toast("No link saved for this problem")
    window.open(current.card.url, "_blank", "noopener,noreferrer")
  }

  const active = current !== undefined
  useShortcut("global.escape", () => void navigate(boardUrl))
  useShortcut("session.reveal", session.revealNext, { enabled: active })
  useShortcut("session.reveal-all", () => session.reveal(SECTION_COUNT), { enabled: active })
  useShortcut("session.open-link", onOpenLink, { enabled: active })
  useShortcut("session.log-revision", onLogRevision, { enabled: active })
  useShortcut("session.log-resolve", onLogResolve, { enabled: active })
  useShortcut("session.to-revise", () => onMove("to_revise"), { enabled: active })
  useShortcut("session.revising", () => onMove("revising"), { enabled: active })
  useShortcut("session.confident", () => onMove("confident"), { enabled: active })

  const queue = session.queue
  let body
  if (board.isError) {
    body = (
      <ErrorState
        title="Couldn't load the revision queue"
        message={errorMessage(board.error)}
        onRetry={() => void board.refetch()}
      />
    )
  } else if (!queue) {
    body = <SessionSkeleton />
  } else if (queue.length === 0) {
    body = (
      <EmptyState
        icon={Columns3}
        title="Nothing to revise"
        description="To Revise and Revising are empty for these filters."
        action={
          <Button variant="outline" nativeButton={false} render={<Link to={boardUrl} />}>
            Back to board
          </Button>
        }
      />
    )
  } else if (current) {
    body = (
      <SessionProblem
        key={current.card.id}
        item={current}
        detail={detail.data}
        revealed={session.revealed}
        onReveal={session.reveal}
        onOpenLink={onOpenLink}
      />
    )
  } else {
    body = <SessionSummary queue={queue} results={session.results} exitTo={boardUrl} />
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SessionTopBar position={session.index} total={queue?.length ?? 0} exitTo={boardUrl} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-8">{body}</main>
      {current && (
        <footer className="sticky bottom-0 border-t bg-background/85 backdrop-blur">
          <div className="mx-auto max-w-4xl px-6 py-3">
            <SessionActions
              revisionLogged={revisionLogged}
              loggingRevision={logRevision.isPending}
              resolveLogged={resolveLogged}
              onLogRevision={onLogRevision}
              onLogResolve={onLogResolve}
              onMove={onMove}
            />
          </div>
        </footer>
      )}
      <LogAttemptDialog
        problem={resolveFor}
        onClose={() => setResolveFor(null)}
        initialType="resolve"
        boardFollowUp={false}
        onLogged={(a) => session.recordAttempt(a.problemId, { type: a.type, outcome: a.outcome })}
      />
    </div>
  )
}
