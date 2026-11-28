import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type {
  Todo,
  TodoCreateInput,
  TodoMoveInput,
  TodoPatchInput,
  TodoStatus,
} from "@cortex/shared"
import { api } from "@/lib/api"
import { invalidateAfter } from "@/lib/invalidate"
import { applyOptimistic, patch, restoreSnapshot } from "@/lib/optimistic"
import { qk } from "@/lib/query-keys"
import { toQueryString } from "@/lib/query-string"

export function useTodos(status: TodoStatus = "active") {
  return useQuery({
    queryKey: qk.todos.list(status),
    queryFn: () => api.get<Todo[]>(`/todos${toQueryString({ status })}`),
  })
}

export function useCreateTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TodoCreateInput) => api.post<Todo>("/todos", input),
    onSuccess: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't add todo" },
  })
}

export function useUpdateTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: TodoPatchInput }) =>
      api.patch<Todo>(`/todos/${id}`, patch),
    onSuccess: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't update todo" },
  })
}

/** Optimistic done/undone; the refetch moves it between the active and done lists. */
export function useToggleTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, done }: { id: number; done: boolean }) =>
      api.patch<Todo>(`/todos/${id}`, { done }),
    onMutate: ({ id, done }) =>
      applyOptimistic(queryClient, [
        patch<Todo[]>(qk.todos.all, (todos) =>
          todos.map((t) =>
            t.id === id ? { ...t, done, doneAt: done ? new Date().toISOString() : null } : t
          )
        ),
      ]),
    onError: (_error, _vars, snapshot) => restoreSnapshot(queryClient, snapshot),
    onSettled: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't update todo" },
  })
}

export function useDeleteTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/todos/${id}`),
    onSuccess: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't delete todo" },
  })
}

/** Same neighbor rules as the server: below `beforeId` / above `afterId`, neither → top. */
function moveTodo(todos: Todo[], { id, beforeId, afterId }: TodoMoveInput): Todo[] {
  const moving = todos.find((t) => t.id === id)
  if (!moving) return todos
  const rest = todos.filter((t) => t.id !== id)
  const afterIndex = afterId != null ? rest.findIndex((t) => t.id === afterId) : -1
  const beforeIndex = beforeId != null ? rest.findIndex((t) => t.id === beforeId) : -1
  const index = afterIndex >= 0 ? afterIndex : beforeIndex >= 0 ? beforeIndex + 1 : 0
  rest.splice(index, 0, moving)
  return rest
}

/** Optimistic reorder of the active list. */
export function useMoveTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (move: TodoMoveInput) => api.post<Todo>("/todos/move", move),
    onMutate: (move) =>
      applyOptimistic(queryClient, [
        patch<Todo[]>(qk.todos.list("active"), (todos) => moveTodo(todos, move)),
      ]),
    onError: (_error, _move, snapshot) => restoreSnapshot(queryClient, snapshot),
    onSettled: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't reorder todos" },
  })
}

export interface TodoRestore {
  todo: Todo
  /** Its neighbors in the active list when it was deleted. */
  beforeId: number | null
  afterId: number | null
}

/**
 * Undo for a delete: re-creates the todo (new id) and puts it back where it was — done again,
 * or between its old neighbors. A neighbor that is gone since (409) leaves it at the top.
 */
export function useRestoreTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ todo, beforeId, afterId }: TodoRestore) => {
      const created = await api.post<Todo>("/todos", { text: todo.text, problemId: todo.problemId })
      if (todo.done) return api.patch<Todo>(`/todos/${created.id}`, { done: true })
      if (beforeId === null && afterId === null) return created
      return api
        .post<Todo>("/todos/move", { id: created.id, beforeId, afterId })
        .catch(() => created)
    },
    onSettled: () => invalidateAfter(queryClient, "todo"),
    meta: { errorTitle: "Couldn't restore todo" },
  })
}
