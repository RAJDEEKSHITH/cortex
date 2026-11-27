import { toast } from "sonner"
import { REVISION_STATUS_LABELS, type BoardColumn } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import { useMoveRevision } from "@/features/revision/hooks/use-revision"

interface BoardFollowUpToastProps {
  toastId: string | number
  problemId: number
  title: string
  current: BoardColumn
}

const TARGETS: BoardColumn[] = ["revising", "confident"]

/** After a revision / re-solve of a board problem: "→ Revising / → Confident / Keep" (§9.8). */
export function BoardFollowUpToast({
  toastId,
  problemId,
  title,
  current,
}: BoardFollowUpToastProps) {
  const move = useMoveRevision()

  function moveTo(status: BoardColumn) {
    move.mutate(
      { problemId, status },
      { onSuccess: () => toast.success(`${title} → ${REVISION_STATUS_LABELS[status]}`) }
    )
    toast.dismiss(toastId)
  }

  return (
    <div className="w-[356px] rounded-xl bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
      <p className="text-[13px] font-medium">Logged. Move it on the board?</p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">
        {title} is in {REVISION_STATUS_LABELS[current]}
      </p>
      <div className="mt-2.5 flex gap-1.5">
        {TARGETS.filter((s) => s !== current).map((status) => (
          <Button key={status} size="sm" variant="secondary" onClick={() => moveTo(status)}>
            → {REVISION_STATUS_LABELS[status]}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => toast.dismiss(toastId)}
        >
          Keep
        </Button>
      </div>
    </div>
  )
}
