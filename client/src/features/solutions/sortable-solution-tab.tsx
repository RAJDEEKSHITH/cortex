import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { Solution } from "@cortex/shared"
import { cn } from "@/lib/utils"

interface SortableSolutionTabProps {
  solution: Solution
  selected: boolean
  onSelect: () => void
}

/** One approach in the tab strip; drag to reorder (pointer or keyboard via dnd-kit). */
export function SortableSolutionTab({ solution, selected, onSelect }: SortableSolutionTabProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: solution.id,
  })

  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      // After dnd-kit's attributes so the tab role wins (it still announces "sortable").
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "h-8 max-w-56 shrink-0 cursor-pointer truncate rounded-lg px-3 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        selected
          ? "bg-card text-foreground shadow-xs ring-1 ring-border"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        isDragging && "z-10 cursor-grabbing opacity-80 shadow-md"
      )}
    >
      {solution.title}
    </button>
  )
}
