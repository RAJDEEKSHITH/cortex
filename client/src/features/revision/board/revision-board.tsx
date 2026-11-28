import { useRef, useState } from "react"
import {
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  type Announcements,
  type DropAnimation,
} from "@dnd-kit/core"
import {
  BOARD_COLUMNS,
  REVISION_STATUS_LABELS,
  type BoardCard,
  type BoardColumn as Column,
  type BoardResponse,
} from "@cortex/shared"
import { cn } from "@/lib/utils"
import { BoardCardBody } from "./board-card-body"
import { BoardColumn } from "./board-column"
import { BoardContextMenu } from "./board-context-menu"
import { BOARD_GRID, findCard, isBoardColumn, locate } from "./board-model"
import { CARD_SURFACE } from "./sortable-board-card"
import type { BoardActions } from "./use-board-actions"
import { useBoardDnd } from "./use-board-dnd"
import { useBoardKeyboard } from "./use-board-keyboard"

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

const DROP_ANIMATION: DropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.4" } } }),
}

interface RevisionBoardProps {
  board: BoardResponse
  actions: BoardActions
}

/** The three columns with drag & drop (pointer + keyboard), keyboard selection and a context menu. */
export function RevisionBoard({ board, actions }: RevisionBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const dnd = useBoardDnd(board)
  const view = dnd.view ?? board
  const { selectedId, setSelectedId } = useBoardKeyboard(view, actions, containerRef)
  const [menuTarget, setMenuTarget] = useState<{ card: BoardCard; column: Column } | null>(null)

  const title = (id: string | number) => findCard(view, Number(id))?.title ?? "card"
  const where = (id: string | number | undefined) => {
    if (id === undefined) return "outside the board"
    if (isBoardColumn(id)) return `the end of ${REVISION_STATUS_LABELS[id]}`
    const at = locate(view, Number(id))
    return at ? `${REVISION_STATUS_LABELS[at.column]}, position ${at.index + 1}` : "the board"
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${title(active.id)}.`,
    onDragOver: ({ active, over }) => `${title(active.id)} is over ${where(over?.id)}.`,
    onDragEnd: ({ active, over }) => `Dropped ${title(active.id)} at ${where(over?.id)}.`,
    onDragCancel: ({ active }) => `Cancelled. ${title(active.id)} went back.`,
  }

  function remove(card: BoardCard) {
    actions.remove(card, view)
  }

  return (
    <DndContext
      sensors={dnd.sensors}
      collisionDetection={dnd.collisionDetection}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      accessibility={{ announcements }}
      {...dnd.handlers}
    >
      <BoardContextMenu target={menuTarget} actions={actions} onRemove={remove}>
        <div
          ref={containerRef}
          className={BOARD_GRID}
          onContextMenuCapture={(event) => {
            const node = (event.target as HTMLElement).closest("[data-card-id]")
            const at = node ? locate(view, Number(node.getAttribute("data-card-id"))) : null
            const card = at ? view[at.column][at.index] : undefined
            if (!at || !card) {
              // Not on a card: keep the browser's own menu instead of an empty one.
              event.stopPropagation()
              return
            }
            setMenuTarget({ card, column: at.column })
            setSelectedId(card.id)
          }}
        >
          {BOARD_COLUMNS.map((column) => (
            <BoardColumn
              key={column}
              column={column}
              cards={view[column]}
              selectedId={selectedId}
              dropTarget={dnd.active?.column === column}
              onOpen={actions.open}
              onSelect={(card) => setSelectedId(card.id)}
            />
          ))}
        </div>
      </BoardContextMenu>

      <DragOverlay dropAnimation={prefersReducedMotion() ? null : DROP_ANIMATION}>
        {dnd.active?.card && (
          <div
            className={cn(
              CARD_SURFACE,
              "cursor-grabbing shadow-xl ring-primary/35 motion-safe:scale-[1.03] motion-safe:rotate-[0.6deg]"
            )}
          >
            <BoardCardBody card={dnd.active.card} column={dnd.active.column} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
