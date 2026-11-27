import { toast } from "sonner"
import type { BoardColumn } from "@cortex/shared"
import { BoardFollowUpToast } from "./board-follow-up-toast"

export function showBoardFollowUp(problemId: number, title: string, current: BoardColumn) {
  toast.custom(
    (id) => (
      <BoardFollowUpToast toastId={id} problemId={problemId} title={title} current={current} />
    ),
    { duration: 8000 }
  )
}
