import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { todayLocal, type ContestDetail, type ProblemListItem } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { UnsavedChangesGuard } from "@/components/common/unsaved-changes-guard"
import { LogAttemptDialog } from "@/features/attempts/log-attempt-dialog"
import { MarkdownNotes } from "@/features/markdown/markdown-notes"
import { useMarkdownNotes } from "@/features/markdown/use-markdown-notes"
import { useOpenQuickAdd } from "@/features/problems/quick-add/quick-add-context"
import { ContestDialog } from "../form/contest-dialog"
import { useDeleteContest, useUpdateContest } from "../hooks/use-contest-mutations"
import { ContestHeader } from "./contest-header"
import { ContestProblems } from "./contest-problems"
import { ContestStats } from "./contest-stats"

const REFLECTION_PLACEHOLDER =
  "What went well, where you got stuck, what to practise before the next round…"

/** §9.11 detail: header, stat row, problems, reflection notes (autosaved). */
export function ContestDetailView({ contest }: { contest: ContestDetail }) {
  const navigate = useNavigate()
  const openQuickAdd = useOpenQuickAdd()
  const update = useUpdateContest()
  const remove = useDeleteContest()
  const reflection = useMarkdownNotes(
    (notesMd) => update.mutateAsync({ id: contest.id, patch: { notesMd } }),
    contest.notesMd
  )
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [logging, setLogging] = useState<ProblemListItem | null>(null)

  function addProblem() {
    openQuickAdd({
      platform: contest.platform,
      source: "contest",
      contestId: contest.id,
      contestResult: "in_contest",
      // Solved during the contest = on the contest's day (never a future date).
      date: contest.date <= todayLocal() ? contest.date : todayLocal(),
    })
  }

  function confirmDelete() {
    remove.mutate(contest.id, {
      onSuccess: () => {
        toast.success(`Deleted ${contest.name}`)
        void navigate("/contests", { replace: true })
      },
    })
  }

  const count = contest.problems.length

  return (
    <div className="space-y-6">
      <ContestHeader
        contest={contest}
        onEdit={() => setEditing(true)}
        onDelete={() => setDeleting(true)}
      />
      <ContestStats contest={contest} />
      <ContestProblems problems={contest.problems} onAdd={addProblem} onLogUpsolve={setLogging} />

      <section aria-label="Reflection">
        <MarkdownNotes
          controller={reflection}
          leading={<h2 className="font-medium">Reflection</h2>}
          placeholder={REFLECTION_PLACEHOLDER}
          emptyHint="No reflection yet — switch to Edit and write down what you learned."
        />
      </section>

      <LogAttemptDialog problem={logging} onClose={() => setLogging(null)} />
      <UnsavedChangesGuard
        notesDirty={reflection.notes.dirty}
        flushNotes={reflection.notes.flush}
      />
      <ContestDialog
        open={editing}
        onOpenChange={setEditing}
        contest={contest}
        onSaved={() => {
          setEditing(false)
          toast.success("Contest saved")
        }}
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete “${contest.name}”?`}
        description={
          count === 0
            ? "Its reflection notes are deleted too. This can't be undone."
            : `${count === 1 ? "Its problem stays" : `Its ${count} problems stay`} in your list, just no longer linked to a contest. Reflection notes are deleted. This can't be undone.`
        }
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
