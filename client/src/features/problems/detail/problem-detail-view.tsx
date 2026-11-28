import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import type { Attempt, ProblemDetail } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { rememberRecentProblem } from "@/features/command/recent-problems"
import { HistoryPanel } from "@/features/attempts/history-panel"
import { LogAttemptDialog } from "@/features/attempts/log-attempt-dialog"
import { SolutionsPanel } from "@/features/solutions/solutions-panel"
import { MarkdownNotes } from "@/features/markdown/markdown-notes"
import { useMarkdownNotes } from "@/features/markdown/use-markdown-notes"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { UnsavedChangesGuard } from "@/components/common/unsaved-changes-guard"
import { useDeleteProblem, useUpdateProblem } from "../hooks/use-problem-mutations"
import { useProblemActions } from "../list/use-problem-actions"
import { EditDetailsDialog } from "./edit-details-dialog"
import { KeyInsightCard } from "./key-insight-card"
import { MetaPanel } from "./meta-panel"
import { ProblemHeader } from "./problem-header"
import { readProblemTab, writeProblemTab, type ProblemTab } from "./problem-tab"
import { ProblemTabs } from "./problem-tabs"
import { useProblemPageShortcuts } from "./use-problem-page-shortcuts"
import { useProblemPatch } from "./use-problem-patch"

const NOTES_PLACEHOLDER =
  "Approach, observations, edge cases… Paste code inside a C++ block (toolbar)."

/** Which attempt dialog is open: a new attempt, or editing one from the history. */
type AttemptDialog = { kind: "new" } | { kind: "edit"; attempt: Attempt } | null

/** §9.6 layout: header, key insight, tabs (≈ 2/3) + sticky meta panel (≈ 1/3). */
export function ProblemDetailView({ problem }: { problem: ProblemDetail }) {
  const navigate = useNavigate()
  const actions = useProblemActions()
  const { save } = useProblemPatch(problem.id)
  const remove = useDeleteProblem()
  const updateProblem = useUpdateProblem()
  const notesCtl = useMarkdownNotes(
    (notesMd) => updateProblem.mutateAsync({ id: problem.id, patch: { notesMd } }),
    problem.notesMd
  )
  const [tab, setTabState] = useState<ProblemTab>(readProblemTab)
  const [attemptDialog, setAttemptDialog] = useState<AttemptDialog>(null)
  const [solutionDirty, setSolutionDirty] = useState(false)
  const [editingDetails, setEditingDetails] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const { id, title, platform, difficultyLabel, rating } = problem
  useEffect(() => {
    rememberRecentProblem({ id, title, platform, difficultyLabel, rating })
  }, [id, title, platform, difficultyLabel, rating])

  function setTab(next: ProblemTab) {
    setTabState(next)
    writeProblemTab(next)
  }

  useProblemPageShortcuts(problem, actions, {
    setTab,
    editNotes: () => {
      setTab("notes")
      notesCtl.startEditing()
    },
    logAttempt: () => setAttemptDialog({ kind: "new" }),
  })

  function confirmDelete() {
    remove.mutate(problem.id, {
      onSuccess: () => {
        toast.success(`Deleted ${problem.title}`)
        void navigate("/problems", { replace: true })
      },
    })
  }

  return (
    <div className="space-y-6">
      <ProblemHeader
        problem={problem}
        onRename={(title) => save({ title })}
        onToggleStar={() => actions.toggleStar(problem)}
        onOpenLink={() => actions.openLink(problem)}
        onRevisionChange={(status) => actions.setRevision(problem, status)}
        onEditDetails={() => setEditingDetails(true)}
        onCopyLink={() => actions.copyLink(problem)}
        onDelete={() => setDeleting(true)}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-8">
        <div className="min-w-0 space-y-6">
          <KeyInsightCard
            value={problem.keyInsight}
            onSave={(keyInsight) => save({ keyInsight })}
          />
          <ProblemTabs
            tab={tab}
            onTabChange={setTab}
            tabs={[
              {
                value: "notes",
                label: "Notes",
                shortcut: "problem.tab-notes",
                content: (
                  <MarkdownNotes
                    controller={notesCtl}
                    placeholder={NOTES_PLACEHOLDER}
                    emptyHint={
                      <>
                        No notes yet — press <ShortcutKbd id="problem.edit-notes" /> to start
                        writing.
                      </>
                    }
                  />
                ),
              },
              {
                value: "solutions",
                label: "Solutions",
                count: problem.solutions.length,
                shortcut: "problem.tab-solutions",
                content: (
                  <SolutionsPanel
                    problemId={problem.id}
                    solutions={problem.solutions}
                    active={tab === "solutions"}
                    onDirtyChange={setSolutionDirty}
                  />
                ),
              },
              {
                value: "history",
                label: "History",
                count: problem.attempts.length,
                shortcut: "problem.tab-history",
                content: (
                  <HistoryPanel
                    attempts={problem.attempts}
                    onLogAttempt={() => setAttemptDialog({ kind: "new" })}
                    onEditAttempt={(attempt) => setAttemptDialog({ kind: "edit", attempt })}
                  />
                ),
              },
            ]}
          />
        </div>
        <MetaPanel problem={problem} />
      </div>

      <LogAttemptDialog
        problem={attemptDialog ? problem : null}
        attempt={attemptDialog?.kind === "edit" ? attemptDialog.attempt : undefined}
        onClose={() => setAttemptDialog(null)}
      />
      <UnsavedChangesGuard
        notesDirty={notesCtl.notes.dirty}
        flushNotes={notesCtl.notes.flush}
        editsDirty={solutionDirty}
      />
      <EditDetailsDialog problem={problem} open={editingDetails} onOpenChange={setEditingDetails} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete “${problem.title}”?`}
        description="Its notes, solutions and attempt history are deleted too. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
