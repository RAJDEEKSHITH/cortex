import { toast } from "sonner"
import type { Todo } from "@cortex/shared"
import { useDeleteTodo, useRestoreTodo, useToggleTodo, useUpdateTodo } from "./hooks/use-todos"

/** Row actions shared by the keyboard shortcuts and the row buttons. */
export function useTodoActions() {
  const toggle = useToggleTodo()
  const update = useUpdateTodo()
  const remove = useDeleteTodo()
  const restore = useRestoreTodo()

  return {
    toggle: (todo: Todo) => toggle.mutate({ id: todo.id, done: !todo.done }),

    rename: (todo: Todo, text: string) => {
      const trimmed = text.trim()
      if (trimmed === "" || trimmed === todo.text) return
      update.mutate({ id: todo.id, patch: { text: trimmed } })
    },

    link: (todo: Todo, problemId: number | null) => {
      if (problemId === todo.problemId) return
      update.mutate({ id: todo.id, patch: { problemId } })
    },

    /** `list` = the list it's deleted from, to remember its neighbors for Undo. */
    remove: (todo: Todo, list: readonly Todo[]) => {
      const index = list.findIndex((t) => t.id === todo.id)
      const beforeId = todo.done ? null : (list[index - 1]?.id ?? null)
      const afterId = todo.done ? null : (list[index + 1]?.id ?? null)
      // mutateAsync: every delete gets its own Undo (mutate's callbacks only follow the latest
      // call). Errors are already toasted by the mutation cache.
      remove
        .mutateAsync(todo.id)
        .then(() =>
          toast.success("Todo deleted", {
            description: todo.text,
            action: {
              label: "Undo",
              onClick: () => restore.mutate({ todo, beforeId, afterId }),
            },
          })
        )
        .catch(() => undefined)
    },
  }
}

export type TodoActions = ReturnType<typeof useTodoActions>
