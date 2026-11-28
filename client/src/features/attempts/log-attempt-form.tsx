import { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  ATTEMPT_TYPE_LABELS,
  ATTEMPT_TYPES,
  attemptCreateInputSchema,
  OUTCOME_LABELS,
  OUTCOMES,
  todayLocal,
  type Attempt,
  type AttemptType,
  type MistakeId,
  type Outcome,
  type RevisionStatus,
} from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { showBoardFollowUp } from "./show-board-follow-up"
import { useCreateAttempt, useUpdateAttempt } from "./hooks/use-attempt-mutations"
import { MistakePicker } from "./mistake-picker"

export interface LogAttemptTarget {
  id: number
  title: string
  firstSolvedOn: string | null
  revisionStatus: RevisionStatus
}

const SOLVED_TYPES: SegmentOption<AttemptType>[] = (["revision", "resolve"] as const).map((t) => ({
  value: t,
  label: ATTEMPT_TYPE_LABELS[t],
}))

// Editing an existing attempt may change any type; the server re-checks the history rule.
const ALL_TYPES: SegmentOption<AttemptType>[] = ATTEMPT_TYPES.map((t) => ({
  value: t,
  label: ATTEMPT_TYPE_LABELS[t],
}))

const OUTCOME_OPTIONS: SegmentOption<Outcome>[] = OUTCOMES.map((o) => ({
  value: o,
  label: OUTCOME_LABELS[o],
}))

interface LogAttemptFormProps {
  problem: LogAttemptTarget
  initialType?: AttemptType
  /** Edit this attempt instead of logging a new one. */
  attempt?: Attempt
  /** Offer the board follow-up toast after a revision / re-solve (off in the revision session). */
  boardFollowUp?: boolean
  onLogged?: (attempt: Attempt) => void
  onDone: () => void
}

/** §9.8 fields. Solve while unsolved; afterwards Revision (reading) or Re-solve (coding). */
export function LogAttemptForm({
  problem,
  initialType,
  attempt,
  boardFollowUp = true,
  onLogged,
  onDone,
}: LogAttemptFormProps) {
  const solved = problem.firstSolvedOn !== null
  const editing = attempt !== undefined
  const [type, setType] = useState<AttemptType>(
    attempt?.type ?? (solved ? (initialType ?? "revision") : "solve")
  )
  const [outcome, setOutcome] = useState<Outcome | null>(attempt?.outcome ?? null)
  const [date, setDate] = useState(() => attempt?.date ?? todayLocal())
  const [time, setTime] = useState(attempt?.timeTakenMin?.toString() ?? "")
  const [mistakes, setMistakes] = useState<MistakeId[]>(attempt?.mistakes ?? [])
  const [notes, setNotes] = useState(attempt?.notes ?? "")
  const [error, setError] = useState<string | null>(null)
  const create = useCreateAttempt(problem.id, { toastErrors: false })
  const update = useUpdateAttempt({ toastErrors: false })
  const pending = create.isPending || update.isPending

  function submit() {
    if (pending) return
    const parsed = attemptCreateInputSchema.safeParse({
      type,
      outcome: type === "revision" ? null : outcome,
      date,
      timeTakenMin: time.trim() === "" ? null : Number(time),
      notes,
      mistakes,
    })
    if (!parsed.success) {
      const issue = parsed.error.issues[0]
      const field = issue?.path[0]
      setError(
        field === "timeTakenMin" ? "Time is minutes, from 1 to 1440" : (issue?.message ?? null)
      )
      return
    }
    setError(null)
    if (attempt) {
      update.mutate(
        { id: attempt.id, patch: parsed.data },
        {
          onSuccess: () => {
            toast.success("Attempt updated", { description: problem.title })
            onDone()
          },
          onError: (e) => setError(e.message),
        }
      )
      return
    }
    create.mutate(parsed.data, {
      onSuccess: (created) => {
        toast.success(`${ATTEMPT_TYPE_LABELS[type]} logged`, { description: problem.title })
        onLogged?.(created)
        if (boardFollowUp && type !== "solve" && problem.revisionStatus !== "none") {
          showBoardFollowUp(problem.id, problem.title, problem.revisionStatus)
        }
        onDone()
      },
      onError: (e) => setError(e.message),
    })
  }

  useShortcut("dialog.submit", submit)

  return (
    <>
      <div className="grid gap-3">
        <FormField label="Type" htmlFor="la-type">
          {solved || editing ? (
            <SegmentedControl
              id="la-type"
              aria-label="Attempt type"
              options={editing ? ALL_TYPES : SOLVED_TYPES}
              value={type}
              onChange={(t) => t && setType(t)}
              numberKeys
            />
          ) : (
            <p id="la-type" className="text-[13px]">
              Solve <span className="text-muted-foreground">— not solved yet</span>
            </p>
          )}
        </FormField>
        {type !== "revision" && (
          <FormField label="Outcome" htmlFor="la-outcome">
            <SegmentedControl
              id="la-outcome"
              aria-label="Outcome"
              options={OUTCOME_OPTIONS}
              value={outcome}
              onChange={setOutcome}
              numberKeys
            />
          </FormField>
        )}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Date" htmlFor="la-date">
            <Input
              id="la-date"
              type="date"
              value={date}
              max={todayLocal()}
              onChange={(e) => setDate(e.target.value)}
            />
          </FormField>
          <FormField label="Time taken (min)" htmlFor="la-time">
            <Input
              id="la-time"
              type="number"
              min={1}
              max={1440}
              placeholder="20"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="tabular-nums"
            />
          </FormField>
        </div>
        <FormField label="Mistakes" htmlFor="la-mistakes">
          <MistakePicker id="la-mistakes" value={mistakes} onChange={setMistakes} />
        </FormField>
        <FormField label="Notes" htmlFor="la-notes">
          <Textarea
            id="la-notes"
            rows={3}
            placeholder="What you noticed this time…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none"
          />
        </FormField>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button onClick={submit} disabled={pending} className="gap-2">
          {pending && <Loader2 className="animate-spin" />}
          {editing ? "Save" : "Log attempt"}
          <ShortcutKbd id="dialog.submit" tone="inverse" />
        </Button>
      </DialogFooter>
    </>
  )
}
