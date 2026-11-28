import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { ProblemListItem } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { LogAttemptDialog } from "@/features/attempts/log-attempt-dialog"
import { KeyHints, type KeyHint } from "@/features/shortcuts/key-hints"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { useDeleteProblem } from "../hooks/use-problem-mutations"
import { ProblemContextMenu } from "./problem-context-menu"
import { ProblemRow, ROW_GRID } from "./problem-row"
import { useProblemActions } from "./use-problem-actions"

const LIST_HINTS: KeyHint[] = [
  { ids: ["list.next", "list.prev"], label: "select" },
  { ids: ["list.open"], label: "open" },
  { ids: ["list.star"], label: "star" },
  { ids: ["list.to-revise"], label: "to revise" },
  { ids: ["list.log-attempt"], label: "log" },
]

interface ProblemListProps {
  items: ProblemListItem[]
  total: number
  hasMore: boolean
  loadingMore: boolean
  onLoadMore: () => void
}

/** Dense rows + keyboard selection (`j/k/enter/o/r/s/a`) + one shared context menu. */
export function ProblemList({ items, total, hasMore, loadingMore, onLoadMore }: ProblemListProps) {
  const actions = useProblemActions()
  const remove = useDeleteProblem()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [menuItem, setMenuItem] = useState<ProblemListItem | null>(null)
  const [logFor, setLogFor] = useState<ProblemListItem | null>(null)
  const [deleteFor, setDeleteFor] = useState<ProblemListItem | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Stable row callbacks (rows are memoized); they read the latest actions through a ref.
  const actionsRef = useRef(actions)
  useLayoutEffect(() => {
    actionsRef.current = actions
  })
  const openRow = useCallback((p: ProblemListItem) => actionsRef.current.open(p), [])
  const toggleRowStar = useCallback((p: ProblemListItem) => actionsRef.current.toggleStar(p), [])

  // Selection is by id so it survives refetches and "Load more"; a vanished row clears it.
  const index = items.findIndex((p) => p.id === selectedId)
  const selected = index >= 0 ? items[index] : undefined

  useEffect(() => {
    if (selectedId === null) return
    const row = listRef.current?.querySelector(`[data-problem-id="${selectedId}"]`)
    row?.scrollIntoView({ block: "nearest" })
  }, [selectedId])

  function step(delta: number) {
    const next = items[Math.min(Math.max(index + delta, 0), items.length - 1)]
    if (next) setSelectedId(next.id)
  }

  const withSelected = (run: (p: ProblemListItem) => void) => () => {
    if (selected) run(selected)
  }

  useShortcut("list.next", () => step(index < 0 ? 0 : 1))
  useShortcut("list.prev", () => step(index < 0 ? 0 : -1))
  useShortcut("list.open", withSelected(actions.open))
  useShortcut("list.open-link", withSelected(actions.openLink))
  useShortcut(
    "list.to-revise",
    withSelected((p) => actions.setRevision(p, "to_revise"))
  )
  useShortcut("list.star", withSelected(actions.toggleStar))
  useShortcut("list.log-attempt", withSelected(setLogFor))

  function confirmDelete() {
    if (!deleteFor) return
    const { id, title } = deleteFor
    remove.mutate(id, {
      onSuccess: () => {
        toast.success(`Deleted ${title}`)
        setDeleteFor(null)
      },
    })
  }

  return (
    <div>
      <div
        className={`${ROW_GRID} h-8 px-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase`}
      >
        <span />
        <span>Problem</span>
        <span />
        <span>Difficulty</span>
        <span className="hidden xl:block">Patterns</span>
        <span />
        <span className="hidden lg:block" />
        <span className="text-right">Solved</span>
        <span />
      </div>
      <ProblemContextMenu
        item={menuItem}
        actions={actions}
        onLogAttempt={setLogFor}
        onDelete={setDeleteFor}
      >
        <ul
          ref={listRef}
          aria-label="Problems"
          className="space-y-px"
          onContextMenuCapture={(e) => {
            const row = (e.target as HTMLElement).closest("[data-problem-id]")
            const id = Number(row?.getAttribute("data-problem-id"))
            const item = items.find((p) => p.id === id) ?? null
            setMenuItem(item)
            if (item) setSelectedId(item.id)
          }}
        >
          {items.map((item) => (
            <ProblemRow
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              onOpen={openRow}
              onSelect={setSelectedId}
              onToggleStar={toggleRowStar}
            />
          ))}
        </ul>
      </ProblemContextMenu>

      <div className="mt-4 flex items-center justify-between gap-3 px-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing {items.length} of {total}
          </span>
          {hasMore && (
            <Button variant="outline" size="sm" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore && <Loader2 className="animate-spin" />}
              Load more
            </Button>
          )}
        </div>
        <KeyHints hints={LIST_HINTS} />
      </div>

      <LogAttemptDialog problem={logFor} onClose={() => setLogFor(null)} />
      <ConfirmDialog
        open={deleteFor !== null}
        onOpenChange={(open) => !open && setDeleteFor(null)}
        title={`Delete “${deleteFor?.title ?? ""}”?`}
        description="Its notes, solutions and attempt history are deleted too. This can't be undone."
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
