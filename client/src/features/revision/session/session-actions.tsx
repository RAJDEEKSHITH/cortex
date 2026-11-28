import { BookOpenCheck, Check, Code2, Loader2 } from "lucide-react"
import { BOARD_COLUMNS, REVISION_STATUS_LABELS, type BoardColumn } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"

const MOVE_KEY: Record<BoardColumn, ShortcutId> = {
  to_revise: "session.to-revise",
  revising: "session.revising",
  confident: "session.confident",
}

interface SessionActionsProps {
  revisionLogged: boolean
  loggingRevision: boolean
  resolveLogged: boolean
  onLogRevision: () => void
  onLogResolve: () => void
  onMove: (column: BoardColumn) => void
}

/** Bottom bar: log (1 / 2), then send the card to a column and go next (← ↓ →). */
export function SessionActions({
  revisionLogged,
  loggingRevision,
  resolveLogged,
  onLogRevision,
  onLogResolve,
  onMove,
}: SessionActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          onClick={onLogRevision}
          disabled={revisionLogged || loggingRevision}
          className="gap-2"
        >
          {loggingRevision ? (
            <Loader2 className="animate-spin" />
          ) : revisionLogged ? (
            <Check className="text-easy" />
          ) : (
            <BookOpenCheck />
          )}
          {revisionLogged ? "Revision logged" : "Log revision"}
          <ShortcutKbd id="session.log-revision" />
        </Button>
        <Button variant="secondary" onClick={onLogResolve} className="gap-2">
          {resolveLogged ? <Check className="text-easy" /> : <Code2 />}
          {resolveLogged ? "Re-solve logged" : "Log re-solve…"}
          <ShortcutKbd id="session.log-resolve" />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-muted-foreground md:inline">Then move & next</span>
        {BOARD_COLUMNS.map((column) => (
          <Button
            key={column}
            variant="outline"
            onClick={() => onMove(column)}
            className={cn(
              "gap-2",
              column === "confident" && "border-easy/40 bg-easy/8 hover:bg-easy/15"
            )}
          >
            <span aria-hidden className={cn("size-2 rounded-full", REVISION_DOT[column])} />
            {REVISION_STATUS_LABELS[column]}
            <span className="sr-only">and go to the next problem</span>
            <ShortcutKbd id={MOVE_KEY[column]} />
          </Button>
        ))}
      </div>
    </div>
  )
}
