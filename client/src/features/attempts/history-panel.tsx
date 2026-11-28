import { useState } from "react"
import { History, Plus } from "lucide-react"
import { toast } from "sonner"
import type { Attempt } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { AttemptItem } from "./attempt-item"
import { useDeleteAttempt } from "./hooks/use-attempt-mutations"

interface HistoryPanelProps {
  /** Newest first (as the API returns them). */
  attempts: Attempt[]
  onLogAttempt: () => void
  onEditAttempt: (attempt: Attempt) => void
}

/** History tab (§9.6): vertical timeline of attempts, newest on top. */
export function HistoryPanel({ attempts, onLogAttempt, onEditAttempt }: HistoryPanelProps) {
  const remove = useDeleteAttempt()
  const [deleteFor, setDeleteFor] = useState<Attempt | null>(null)

  const logButton = (
    <Button onClick={onLogAttempt} className="gap-2">
      <Plus /> Log attempt
      <ShortcutKbd id="problem.log-attempt" tone="inverse" />
    </Button>
  )

  if (attempts.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No attempts yet"
        description="Log the first solve — outcome, time and mistakes feed your stats."
        action={logButton}
      />
    )
  }

  function confirmDelete() {
    if (!deleteFor) return
    remove.mutate(deleteFor.id, {
      onSuccess: () => {
        toast.success("Attempt deleted")
        setDeleteFor(null)
      },
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground tabular-nums">
          {attempts.length} {attempts.length === 1 ? "attempt" : "attempts"}
        </p>
        {logButton}
      </div>
      <ol aria-label="Attempt history">
        {attempts.map((attempt) => (
          <AttemptItem
            key={attempt.id}
            attempt={attempt}
            onEdit={() => onEditAttempt(attempt)}
            onDelete={() => setDeleteFor(attempt)}
          />
        ))}
      </ol>
      <ConfirmDialog
        open={deleteFor !== null}
        onOpenChange={(open) => !open && setDeleteFor(null)}
        title="Delete this attempt?"
        description="Stats, streaks and the problem's dates are recalculated without it."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
