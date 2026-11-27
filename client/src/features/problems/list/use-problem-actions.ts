import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { REVISION_STATUS_LABELS, type ProblemListItem, type RevisionStatus } from "@cortex/shared"
import { useMoveRevision } from "@/features/revision/hooks/use-revision"
import { useToggleStar } from "../hooks/use-problem-mutations"

type Row = Pick<ProblemListItem, "id" | "title" | "url" | "isStarred" | "revisionStatus">

function revisionToast(status: RevisionStatus, title: string): string {
  if (status === "none") return `Removed ${title} from the board`
  return `${title} → ${REVISION_STATUS_LABELS[status]}`
}

/** Row actions shared by the keyboard shortcuts and the context menu. */
export function useProblemActions() {
  const navigate = useNavigate()
  const star = useToggleStar()
  const move = useMoveRevision()

  return {
    open: (p: Row) => void navigate(`/problems/${p.id}`),

    openLink: (p: Row) => {
      if (!p.url) return void toast("No link saved for this problem")
      window.open(p.url, "_blank", "noopener,noreferrer")
    },

    copyLink: (p: Row) => {
      if (!p.url) return void toast("No link saved for this problem")
      navigator.clipboard.writeText(p.url).then(
        () => toast.success("Link copied"),
        () => toast.error("Couldn't copy the link")
      )
    },

    toggleStar: (p: Row) => star.mutate({ id: p.id, isStarred: !p.isStarred }),

    setRevision: (p: Row, status: RevisionStatus) => {
      if (p.revisionStatus === status) {
        return void toast(`${p.title} is already in ${REVISION_STATUS_LABELS[status]}`)
      }
      move.mutate(
        { problemId: p.id, status },
        { onSuccess: () => toast.success(revisionToast(status, p.title)) }
      )
    },
  }
}

export type ProblemActions = ReturnType<typeof useProblemActions>
