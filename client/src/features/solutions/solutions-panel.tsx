import { useCallback, useState } from "react"
import { Layers, Plus } from "lucide-react"
import { toast } from "sonner"
import type { Solution } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import {
  useCreateSolution,
  useDeleteSolution,
  useReorderSolutions,
} from "./hooks/use-solution-mutations"
import { SolutionEditor } from "./solution-editor"
import { SolutionTabStrip } from "./solution-tab-strip"
import { SolutionView } from "./solution-view"

interface SolutionsPanelProps {
  problemId: number
  solutions: Solution[]
  /** The Solutions tab is showing (`[` / `]` only work then). */
  active: boolean
  /** Unsaved edits, for the page's leave guard. Must be stable (a state setter). */
  onDirtyChange: (dirty: boolean) => void
}

/** Solutions tab (§9.6): approaches as tabs, each with complexities and a markdown write-up. */
export function SolutionsPanel({
  problemId,
  solutions,
  active,
  onDirtyChange,
}: SolutionsPanelProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [editing, setEditing] = useState<{ id: number; isNew: boolean } | null>(null)
  const [dirty, setDirty] = useState(false)
  const [deleteFor, setDeleteFor] = useState<Solution | null>(null)
  const create = useCreateSolution(problemId)
  const remove = useDeleteSolution(problemId)
  const reorder = useReorderSolutions(problemId)

  const index = Math.max(
    0,
    solutions.findIndex((s) => s.id === selectedId)
  )
  const selected = solutions[index]

  function select(id: number) {
    if (editing && editing.id !== id) {
      if (dirty) return void toast("Save or discard your changes first")
      setEditing(null)
    }
    setSelectedId(id)
  }

  function step(delta: number) {
    const next = solutions[index + delta]
    if (next) select(next.id)
  }

  useShortcut("problem.prev-solution", () => step(-1), { enabled: active })
  useShortcut("problem.next-solution", () => step(1), { enabled: active })

  function add() {
    if (editing && dirty) return void toast("Save or discard your changes first")
    create.mutate(
      { title: `Approach ${solutions.length + 1}` },
      {
        onSuccess: (solution) => {
          setSelectedId(solution.id)
          setEditing({ id: solution.id, isNew: true })
        },
      }
    )
  }

  const updateDirty = useCallback(
    (next: boolean) => {
      setDirty(next)
      onDirtyChange(next)
    },
    [onDirtyChange]
  )

  function confirmDelete() {
    if (!deleteFor) return
    const { id, title } = deleteFor
    const neighbor = solutions[index + 1] ?? solutions[index - 1]
    remove.mutate(id, {
      onSuccess: () => {
        toast.success(`Deleted “${title}”`)
        setDeleteFor(null)
        if (editing?.id === id) setEditing(null)
        setSelectedId(neighbor?.id ?? null)
      },
    })
  }

  if (!selected) {
    return (
      <EmptyState
        icon={Layers}
        title="No solutions yet"
        description="Log each approach — brute force to optimal — with its time and space complexity."
        action={
          <Button onClick={add} disabled={create.isPending}>
            <Plus /> Add approach
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-3">
      <SolutionTabStrip
        solutions={solutions}
        selectedId={selected.id}
        onSelect={select}
        onReorder={(ids) => reorder.mutate(ids)}
        onAdd={add}
        adding={create.isPending}
      />
      {editing?.id === selected.id ? (
        <SolutionEditor
          key={selected.id}
          solution={selected}
          focusTitle={editing.isNew}
          onDone={() => setEditing(null)}
          onDirtyChange={updateDirty}
        />
      ) : (
        <SolutionView
          solution={selected}
          onEdit={() => setEditing({ id: selected.id, isNew: false })}
          onDelete={() => setDeleteFor(selected)}
        />
      )}
      <ConfirmDialog
        open={deleteFor !== null}
        onOpenChange={(open) => !open && setDeleteFor(null)}
        title={`Delete “${deleteFor?.title ?? ""}”?`}
        description="The write-up and complexities of this approach are deleted. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
