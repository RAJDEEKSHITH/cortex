import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable"
import { Plus } from "lucide-react"
import type { Solution } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { restrictToHorizontalAxis } from "./restrict-horizontal"
import { SortableSolutionTab } from "./sortable-solution-tab"

interface SolutionTabStripProps {
  solutions: Solution[]
  selectedId: number | null
  onSelect: (id: number) => void
  onReorder: (ids: number[]) => void
  onAdd: () => void
  adding: boolean
}

/** Approaches as draggable tabs (`[` / `]` to switch) + "Add approach". */
export function SolutionTabStrip({
  solutions,
  selectedId,
  onSelect,
  onReorder,
  onAdd,
  adding,
}: SolutionTabStripProps) {
  // A small distance keeps a plain click a click (select), not a drag.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const ids = solutions.map((s) => s.id)
    const from = ids.indexOf(Number(active.id))
    const to = ids.indexOf(Number(over.id))
    if (from < 0 || to < 0) return
    onReorder(arrayMove(ids, from, to))
  }

  return (
    <div className="flex items-center gap-2">
      <div
        role="tablist"
        aria-label="Approaches"
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-xl bg-muted/60 p-1"
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToHorizontalAxis]}
          onDragEnd={onDragEnd}
        >
          <SortableContext
            items={solutions.map((s) => s.id)}
            strategy={horizontalListSortingStrategy}
          >
            {solutions.map((s) => (
              <SortableSolutionTab
                key={s.id}
                solution={s}
                selected={s.id === selectedId}
                onSelect={() => onSelect(s.id)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Add approach"
              onClick={onAdd}
              disabled={adding}
            />
          }
        >
          <Plus />
        </TooltipTrigger>
        <TooltipContent>Add approach</TooltipContent>
      </Tooltip>
      <span className="hidden items-center gap-1 text-xs text-muted-foreground lg:inline-flex">
        <ShortcutKbd id="problem.prev-solution" />
        <ShortcutKbd id="problem.next-solution" />
      </span>
    </div>
  )
}
