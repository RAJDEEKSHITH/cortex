/** Router state asking /todos to focus "Add a todo…" on arrival (palette → Add todo). */
export const FOCUS_TODO_INPUT = { focusTodoInput: true } as const

export function wantsTodoInputFocus(state: unknown): boolean {
  return typeof state === "object" && state !== null && "focusTodoInput" in state
}
