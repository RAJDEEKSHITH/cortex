import { Columns3, FilterX, ListChecks, Play } from "lucide-react"
import { Link } from "react-router-dom"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { PageHeader } from "@/components/common/page-header"
import { Button } from "@/components/ui/button"
import { BoardFilters } from "@/features/revision/board/board-filters"
import { BoardKeyHints } from "@/features/revision/board/board-key-hints"
import { BoardSkeleton } from "@/features/revision/board/board-skeleton"
import { RevisionBoard } from "@/features/revision/board/revision-board"
import { useBoardActions } from "@/features/revision/board/use-board-actions"
import { useBoardFilters } from "@/features/revision/board/use-board-filters"
import { useBoard } from "@/features/revision/hooks/use-revision"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { errorMessage } from "@/lib/api"

export function RevisionPage() {
  useShortcutScope("revision-board")
  const { filters, setFilters, clearFilters, hasFilters } = useBoardFilters()
  const board = useBoard(filters)
  const actions = useBoardActions(filters)

  const data = board.data
  const total = data ? data.to_revise.length + data.revising.length + data.confident.length : 0
  const queued = data ? data.to_revise.length + data.revising.length : 0

  return (
    <>
      <PageHeader
        title="Revision"
        description="To Revise → Revising → Confident. Drag cards, or use the keyboard."
        actions={
          <Button onClick={() => actions.startSession()} disabled={queued === 0} className="gap-2">
            <Play /> Start session
            <ShortcutKbd id="board.start-session" tone="inverse" />
          </Button>
        }
      />

      <div className="mb-4 flex items-center justify-between gap-4">
        <BoardFilters
          filters={filters}
          setFilters={setFilters}
          onClear={clearFilters}
          hasFilters={hasFilters}
        />
        <BoardKeyHints />
      </div>

      {board.isPending ? (
        <BoardSkeleton />
      ) : board.isError ? (
        <ErrorState
          title="Couldn't load the board"
          message={errorMessage(board.error)}
          onRetry={() => void board.refetch()}
        />
      ) : total === 0 && hasFilters ? (
        <EmptyState
          icon={FilterX}
          title="No cards match these filters"
          description="Loosen a filter or clear them."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : total === 0 ? (
        <EmptyState
          icon={Columns3}
          title="Your revision board is empty"
          description={
            <>
              Right-click any problem → Add to To Revise, or select it and press{" "}
              <ShortcutKbd id="list.to-revise" />.
            </>
          }
          action={
            <Button variant="outline" nativeButton={false} render={<Link to="/problems" />}>
              <ListChecks /> Go to problems
            </Button>
          }
        />
      ) : (
        <RevisionBoard board={board.data} actions={actions} />
      )}
    </>
  )
}
