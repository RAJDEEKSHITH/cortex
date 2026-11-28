import { useEffect, useRef, useState } from "react"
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
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import type { Todo } from "@cortex/shared"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { restrictToVerticalAxis } from "@/lib/dnd-modifiers"
import { useMoveTodo } from "./hooks/use-todos"
import { TodoRow, type RowMode } from "./todo-row"
import { useTodoActions } from "./use-todo-actions"

interface TodoListProps {
  todos: Todo[]
  /** Active list: drag to reorder. The done list is ordered by completion. */
  sortable: boolean
}

/** Rows + keyboard (`j/k/x/e/delete/mod+l`) + dnd-kit reorder (optimistic). */
export function TodoList({ todos, sortable }: TodoListProps) {
  const actions = useTodoActions()
  const move = useMoveTodo()
  const listRef = useRef<HTMLUListElement>(null)
  // Remember the index too: when the selected row leaves (toggled, deleted) the selection
  // stays at the same height instead of vanishing.
  const [selection, setSelection] = useState<{ id: number; index: number } | null>(null)
  const [mode, setMode] = useState<{ id: number; mode: RowMode } | null>(null)

  const found = selection ? todos.findIndex((t) => t.id === selection.id) : -1
  const index =
    found >= 0
      ? found
      : selection && todos.length > 0
        ? Math.min(selection.index, todos.length - 1)
        : -1
  const selected = index >= 0 ? todos[index] : undefined

  useEffect(() => {
    if (!selected) return
    listRef.current
      ?.querySelector(`[data-todo-id="${selected.id}"]`)
      ?.scrollIntoView({ block: "nearest" })
  }, [selected])

  function select(i: number) {
    const todo = todos[Math.min(Math.max(i, 0), todos.length - 1)]
    if (todo) setSelection({ id: todo.id, index: todos.indexOf(todo) })
  }

  const onSelected = (run: (todo: Todo) => void) => () => {
    if (selected) run(selected)
  }

  useShortcut("todos.down", () => select(index < 0 ? 0 : index + 1))
  useShortcut("todos.up", () => select(index < 0 ? 0 : index - 1))
  useShortcut("todos.toggle", onSelected(actions.toggle))
  useShortcut(
    "todos.edit",
    onSelected((t) => setMode({ id: t.id, mode: "edit" }))
  )
  useShortcut(
    "todos.link-problem",
    onSelected((t) => setMode({ id: t.id, mode: "link" }))
  )
  useShortcut(
    "todos.delete",
    onSelected((t) => actions.remove(t, todos))
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const from = todos.findIndex((t) => t.id === active.id)
    const to = todos.findIndex((t) => t.id === over.id)
    if (from < 0 || to < 0) return
    const next = arrayMove(todos, from, to)
    move.mutate({
      id: Number(active.id),
      beforeId: next[to - 1]?.id ?? null,
      afterId: next[to + 1]?.id ?? null,
    })
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul ref={listRef} aria-label="Todos" className="space-y-px">
          {todos.map((todo, i) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              selected={todo.id === selected?.id}
              mode={mode?.id === todo.id ? mode.mode : "view"}
              sortable={sortable}
              actions={actions}
              onSelect={() => setSelection({ id: todo.id, index: i })}
              onModeChange={(m) => setMode(m === "view" ? null : { id: todo.id, mode: m })}
              onDelete={() => actions.remove(todo, todos)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
