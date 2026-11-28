import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Link2, Trash2, X } from "lucide-react"
import { Link } from "react-router-dom"
import type { Todo } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { PlatformBadge } from "@/components/common/platform-badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { cn } from "@/lib/utils"
import { ProblemLinkPicker } from "./problem-link-picker"
import { TodoText } from "./todo-text"
import type { TodoActions } from "./use-todo-actions"

export type RowMode = "view" | "edit" | "link"

interface TodoRowProps {
  todo: Todo
  selected: boolean
  mode: RowMode
  /** Drag handle shown (active list only). */
  sortable: boolean
  actions: TodoActions
  onSelect: () => void
  onModeChange: (mode: RowMode) => void
  onDelete: () => void
}

const HOVER_ONLY =
  "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 group-data-selected:opacity-100"

export function TodoRow({
  todo,
  selected,
  mode,
  sortable,
  actions,
  onSelect,
  onModeChange,
  onDelete,
}: TodoRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id, disabled: !sortable })

  return (
    <li
      ref={setNodeRef}
      data-todo-id={todo.id}
      data-selected={selected || undefined}
      onFocus={onSelect}
      onClick={onSelect}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        // px-3 + gap-2 put the checkbox under the input's "+" icon and the text under its text.
        "group relative flex h-11 items-center gap-2 rounded-lg px-3 transition-colors duration-150 hover:bg-muted/70",
        selected && "bg-primary/6 hover:bg-primary/8",
        isDragging && "z-10 bg-card shadow-lg ring-1 ring-border"
      )}
    >
      {selected && (
        <span
          aria-hidden
          className="bg-primary absolute top-2 bottom-2 left-0 w-0.5 rounded-full"
        />
      )}
      {sortable ? (
        <button
          ref={setActivatorNodeRef}
          type="button"
          aria-label="Reorder"
          {...attributes}
          {...listeners}
          className={cn(
            "absolute top-1/2 -left-6 grid size-6 -translate-y-1/2 cursor-grab place-items-center rounded text-muted-foreground/60 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing",
            HOVER_ONLY
          )}
        >
          <GripVertical className="size-4" />
        </button>
      ) : null}
      <Checkbox
        aria-label={todo.done ? "Mark as not done" : "Mark as done"}
        checked={todo.done}
        onCheckedChange={() => actions.toggle(todo)}
      />
      <TodoText
        text={todo.text}
        done={todo.done}
        editing={mode === "edit"}
        onStartEdit={() => onModeChange("edit")}
        onEndEdit={(text) => {
          if (text !== null) actions.rename(todo, text)
          onModeChange("view")
        }}
      />

      {mode === "link" ? (
        <div className="w-72 shrink-0">
          <ProblemLinkPicker
            onPick={(problem) => {
              actions.link(todo, problem.id)
              onModeChange("view")
            }}
            onCancel={() => onModeChange("view")}
          />
        </div>
      ) : (
        todo.problem && (
          <span className="flex max-w-64 shrink-0 items-center gap-1 rounded-md bg-secondary py-0.5 pr-0.5 pl-1.5 text-xs">
            <PlatformBadge platform={todo.problem.platform} className="h-4 min-w-6 text-[10px]" />
            <Link
              to={`/problems/${todo.problem.id}`}
              className="truncate font-medium hover:text-primary"
            >
              {todo.problem.title}
            </Link>
            <button
              type="button"
              aria-label="Unlink problem"
              onClick={() => actions.link(todo, null)}
              className="grid size-4 place-items-center rounded text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </span>
        )
      )}

      {todo.done && todo.doneAt && (
        <DateText value={todo.doneAt} className="shrink-0 text-xs text-muted-foreground" />
      )}

      <div className={cn("flex shrink-0 items-center", HOVER_ONLY)}>
        {mode !== "link" && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={todo.problem ? "Change linked problem" : "Link a problem"}
                  onClick={() => onModeChange("link")}
                />
              }
            >
              <Link2 />
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-2">
              Link a problem <ShortcutKbd id="todos.link-problem" />
            </TooltipContent>
          </Tooltip>
        )}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Delete todo"
                onClick={onDelete}
                className="hover:text-destructive"
              />
            }
          >
            <Trash2 />
          </TooltipTrigger>
          <TooltipContent className="flex items-center gap-2">
            Delete <ShortcutKbd id="todos.delete" />
          </TooltipContent>
        </Tooltip>
      </div>
    </li>
  )
}
