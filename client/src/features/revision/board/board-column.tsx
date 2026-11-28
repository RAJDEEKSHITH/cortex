import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { REVISION_STATUS_LABELS, type BoardCard, type BoardColumn as Column } from "@cortex/shared"
import { REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"
import { COLUMN_EMPTY_HINT } from "./board-model"
import { SortableBoardCard } from "./sortable-board-card"

interface BoardColumnProps {
  column: Column
  cards: BoardCard[]
  selectedId: number | null
  /** The column the dragged card currently sits in. */
  dropTarget: boolean
  onOpen: (card: BoardCard) => void
  onSelect: (card: BoardCard) => void
}

/** One column: header (color + count) and a droppable, sortable list of cards. */
export function BoardColumn({
  column,
  cards,
  selectedId,
  dropTarget,
  onOpen,
  onSelect,
}: BoardColumnProps) {
  // The whole column body is a drop target, so empty columns (and the space below the last
  // card) accept drops too.
  const { setNodeRef } = useDroppable({ id: column })

  return (
    <section aria-label={REVISION_STATUS_LABELS[column]} className="flex min-w-0 flex-col">
      <header className="flex h-9 items-center gap-2 px-1.5">
        <span aria-hidden className={cn("size-2 rounded-full", REVISION_DOT[column])} />
        <h2 className="text-[13px] font-semibold">{REVISION_STATUS_LABELS[column]}</h2>
        <span className="text-xs text-muted-foreground tabular-nums">{cards.length}</span>
      </header>
      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={cn(
            "flex min-h-40 flex-1 flex-col gap-2 rounded-2xl bg-muted/45 p-2 ring-1 ring-transparent transition-colors duration-150",
            dropTarget && "bg-muted/70 ring-border"
          )}
        >
          {cards.map((card) => (
            <SortableBoardCard
              key={card.id}
              card={card}
              column={column}
              selected={card.id === selectedId}
              onOpen={() => onOpen(card)}
              onSelect={() => onSelect(card)}
            />
          ))}
          {cards.length === 0 && (
            <li className="grid min-h-28 place-items-center rounded-xl border border-dashed px-4 py-6 text-center text-xs text-balance text-muted-foreground">
              {COLUMN_EMPTY_HINT[column]}
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  )
}
