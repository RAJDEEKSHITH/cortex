import { useState } from "react"
import type { Attempt, AttemptType } from "@cortex/shared"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { LogAttemptForm, type LogAttemptTarget } from "./log-attempt-form"

interface LogAttemptDialogProps {
  /** The problem to log for; null = closed. */
  problem: LogAttemptTarget | null
  onClose: () => void
  initialType?: AttemptType
  /** Edit this attempt instead of logging a new one (problem page history). */
  attempt?: Attempt
  boardFollowUp?: boolean
  onLogged?: (attempt: Attempt) => void
}

/** Log attempt (IMPLEMENTATION.md §9.8) — `a` on the problems list and problem page; also edits. */
export function LogAttemptDialog({
  problem,
  onClose,
  initialType,
  attempt,
  boardFollowUp,
  onLogged,
}: LogAttemptDialogProps) {
  // Keep showing the last content while the dialog animates out.
  const [last, setLast] = useState({ problem, attempt })
  if (problem !== null && (problem !== last.problem || attempt !== last.attempt)) {
    setLast({ problem, attempt })
  }
  const shown = problem === null ? last : { problem, attempt }

  return (
    <Dialog open={problem !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {shown.problem && (
          <>
            <DialogHeader>
              <DialogTitle>{shown.attempt ? "Edit attempt" : "Log attempt"}</DialogTitle>
              <DialogDescription className="truncate">{shown.problem.title}</DialogDescription>
            </DialogHeader>
            <LogAttemptForm
              key={`${shown.problem.id}-${shown.attempt?.id ?? "new"}`}
              problem={shown.problem}
              initialType={initialType}
              attempt={shown.attempt}
              boardFollowUp={boardFollowUp}
              onLogged={onLogged}
              onDone={onClose}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
