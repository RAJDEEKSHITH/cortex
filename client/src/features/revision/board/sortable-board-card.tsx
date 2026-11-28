import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { BoardCard, BoardColumn } from "@cortex/shared"
import { cn } from "@/lib/utils"
import { BoardCardBody } from "./board-card-body"

export const CARD_SURFACE =
  "relative rounded-xl bg-card p-3 text-left ring-1 ring-border transition-[translate,background-color] duration-150 ease-out"

interface SortableBoardCardProps {
  card: BoardCard
  column: BoardColumn
  selected: boolean
  onOpen: () => void
  onSelect: () => void
}

/** A board card: click opens, drag moves (pointer, or Space with the keyboard sensor). */
export function SortableBoardCard({
  card,
  column,
  selected,
  onOpen,
  onSelect,
}: SortableBoardCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  })

  return (
    <li
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-label={card.title}
      data-card-id={card.id}
      data-selected={selected || undefined}
      onClick={onOpen}
      onFocus={onSelect}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        CARD_SURFACE,
        "cursor-pointer outline-none hover:ring-foreground/15 focus-visible:ring-2 focus-visible:ring-ring/60 motion-safe:hover:-translate-y-px",
        selected && "bg-primary/4 ring-primary/45 hover:ring-primary/55",
        // The overlay carries the card while dragging; the slot left behind stays as a ghost.
        isDragging && "opacity-40 motion-safe:hover:translate-y-0"
      )}
    >
      {selected && (
        <span
          aria-hidden
          className="bg-primary absolute top-3 bottom-3 left-0 w-0.5 rounded-full"
        />
      )}
      <BoardCardBody card={card} column={column} />
    </li>
  )
}
