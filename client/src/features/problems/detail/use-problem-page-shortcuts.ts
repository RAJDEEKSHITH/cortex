import type { ProblemDetail } from "@cortex/shared"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { nextRevisionStatus } from "@/lib/revision-status"
import type { ProblemActions } from "../list/use-problem-actions"
import type { ProblemTab } from "./problem-tab"

interface PageHandlers {
  setTab: (tab: ProblemTab) => void
  editNotes: () => void
  logAttempt: () => void
}

/** §10 "Problem page" shortcuts (previous / next solution live in the Solutions panel). */
export function useProblemPageShortcuts(
  problem: ProblemDetail,
  actions: ProblemActions,
  { setTab, editNotes, logAttempt }: PageHandlers
) {
  useShortcut("problem.open-link", () => actions.openLink(problem))
  useShortcut("problem.star", () => actions.toggleStar(problem))
  useShortcut("problem.cycle-revision", () =>
    actions.setRevision(problem, nextRevisionStatus(problem.revisionStatus))
  )
  useShortcut("problem.log-attempt", logAttempt)
  useShortcut("problem.edit-notes", editNotes)
  useShortcut("problem.tab-notes", () => setTab("notes"))
  useShortcut("problem.tab-solutions", () => setTab("solutions"))
  useShortcut("problem.tab-history", () => setTab("history"))
}
