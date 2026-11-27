import { useState } from "react"
import type { AttemptType } from "@cortex/shared"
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
}

/** Log attempt (IMPLEMENTATION.md §9.8) — `a` on the problems list and problem page. */
export function LogAttemptDialog({ problem, onClose, initialType }: LogAttemptDialogProps) {
  // Keep showing the last problem while the dialog animates out.
  const [last, setLast] = useState(problem)
  if (problem !== null && problem !== last) setLast(problem)
  const shown = problem ?? last

  return (
    <Dialog open={problem !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {shown && (
          <>
            <DialogHeader>
              <DialogTitle>Log attempt</DialogTitle>
              <DialogDescription className="truncate">{shown.title}</DialogDescription>
            </DialogHeader>
            <LogAttemptForm
              key={shown.id}
              problem={shown}
              initialType={initialType}
              onDone={onClose}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
