// Single source of truth for keyboard shortcuts (IMPLEMENTATION.md §10).
// Bind a handler with useShortcut(id, handler); never add raw keydown listeners for app shortcuts.
//
// `keys`: alternatives for one action (["delete", "backspace"]), or — with `sequence: true` —
// keys pressed one after another (["g", "d"], 1s timeout). Combos are lowercase, "+"-joined.

export const SHORTCUT_SCOPES = [
  "global",
  "navigation",
  "problems-list",
  "problem-page",
  "editor",
  "revision-board",
  "revision-session",
  "todos",
  "dashboard",
  "dialogs",
] as const

export type ShortcutScope = (typeof SHORTCUT_SCOPES)[number]

export const SCOPE_LABELS: Record<ShortcutScope, string> = {
  global: "Global",
  navigation: "Navigation",
  "problems-list": "Problems list",
  "problem-page": "Problem page",
  editor: "Editor",
  "revision-board": "Revision board",
  "revision-session": "Revision session",
  todos: "Todos",
  dashboard: "Dashboard",
  dialogs: "Dialogs",
}

export interface ShortcutDef {
  id: string
  keys: readonly string[]
  sequence?: boolean
  description: string
  scope: ShortcutScope
  /** Fires even while typing in an input / textarea / CodeMirror. */
  allowInInput?: boolean
}

// prettier-ignore
export const SHORTCUTS = [
  // Global
  { id: "global.palette", keys: ["mod+k"], description: "Open command palette", scope: "global", allowInInput: true },
  { id: "global.help", keys: ["?"], description: "Show keyboard shortcuts", scope: "global" },
  { id: "global.new-problem", keys: ["n"], description: "New problem (quick add)", scope: "global" },
  { id: "global.focus-search", keys: ["/"], description: "Focus page search", scope: "global" },
  { id: "global.toggle-sidebar", keys: ["mod+b"], description: "Toggle sidebar", scope: "global" },
  { id: "global.escape", keys: ["escape"], description: "Close dialog / exit focus mode", scope: "global", allowInInput: true },

  // Navigation
  { id: "nav.dashboard", keys: ["g", "d"], sequence: true, description: "Go to Dashboard", scope: "navigation" },
  { id: "nav.problems", keys: ["g", "p"], sequence: true, description: "Go to Problems", scope: "navigation" },
  { id: "nav.revision", keys: ["g", "r"], sequence: true, description: "Go to Revision", scope: "navigation" },
  { id: "nav.contests", keys: ["g", "c"], sequence: true, description: "Go to Contests", scope: "navigation" },
  { id: "nav.todos", keys: ["g", "t"], sequence: true, description: "Go to Todos", scope: "navigation" },
  { id: "nav.shortcuts", keys: ["g", "k"], sequence: true, description: "Go to Shortcuts", scope: "navigation" },
  { id: "nav.settings", keys: ["g", "s"], sequence: true, description: "Go to Settings", scope: "navigation" },

  // Problems list
  { id: "list.next", keys: ["j"], description: "Next row", scope: "problems-list" },
  { id: "list.prev", keys: ["k"], description: "Previous row", scope: "problems-list" },
  { id: "list.open", keys: ["enter"], description: "Open problem", scope: "problems-list" },
  { id: "list.open-link", keys: ["o"], description: "Open problem link", scope: "problems-list" },
  { id: "list.to-revise", keys: ["r"], description: "Add to To Revise", scope: "problems-list" },
  { id: "list.star", keys: ["s"], description: "Star / unstar", scope: "problems-list" },
  { id: "list.log-attempt", keys: ["a"], description: "Log attempt", scope: "problems-list" },

  // Problem page
  { id: "problem.edit-notes", keys: ["e"], description: "Edit notes", scope: "problem-page" },
  { id: "problem.log-attempt", keys: ["a"], description: "Log attempt", scope: "problem-page" },
  { id: "problem.open-link", keys: ["o"], description: "Open problem link", scope: "problem-page" },
  { id: "problem.star", keys: ["s"], description: "Star / unstar", scope: "problem-page" },
  { id: "problem.cycle-revision", keys: ["r"], description: "Cycle revision status", scope: "problem-page" },
  { id: "problem.prev-solution", keys: ["["], description: "Previous solution", scope: "problem-page" },
  { id: "problem.next-solution", keys: ["]"], description: "Next solution", scope: "problem-page" },
  { id: "problem.tab-notes", keys: ["1"], description: "Notes tab", scope: "problem-page" },
  { id: "problem.tab-solutions", keys: ["2"], description: "Solutions tab", scope: "problem-page" },
  { id: "problem.tab-history", keys: ["3"], description: "History tab", scope: "problem-page" },

  // Editor
  { id: "editor.save", keys: ["mod+s"], description: "Save now", scope: "editor", allowInInput: true },
  { id: "editor.toggle-preview", keys: ["mod+/"], description: "Toggle edit / preview", scope: "editor", allowInInput: true },
  { id: "editor.insert-cpp", keys: ["mod+shift+c"], description: "Insert C++ code block", scope: "editor", allowInInput: true },

  // Revision board
  { id: "board.down", keys: ["j"], description: "Next card in column", scope: "revision-board" },
  { id: "board.up", keys: ["k"], description: "Previous card in column", scope: "revision-board" },
  { id: "board.left", keys: ["h"], description: "Previous column", scope: "revision-board" },
  { id: "board.right", keys: ["l"], description: "Next column", scope: "revision-board" },
  { id: "board.move-left", keys: ["shift+h"], description: "Move card to previous column", scope: "revision-board" },
  { id: "board.move-right", keys: ["shift+l"], description: "Move card to next column", scope: "revision-board" },
  { id: "board.open", keys: ["enter"], description: "Open problem", scope: "revision-board" },
  { id: "board.remove", keys: ["x"], description: "Remove from board", scope: "revision-board" },
  { id: "board.start-session", keys: ["mod+enter"], description: "Start revision session", scope: "revision-board" },

  // Revision session
  { id: "session.reveal", keys: ["space"], description: "Reveal next section", scope: "revision-session" },
  { id: "session.reveal-all", keys: ["shift+space"], description: "Reveal all sections", scope: "revision-session" },
  { id: "session.open-link", keys: ["o"], description: "Open problem link", scope: "revision-session" },
  { id: "session.log-revision", keys: ["1"], description: "Log revision", scope: "revision-session" },
  { id: "session.log-resolve", keys: ["2"], description: "Log re-solve", scope: "revision-session" },
  { id: "session.to-revise", keys: ["arrowleft"], description: "Move to To Revise, next problem", scope: "revision-session" },
  { id: "session.revising", keys: ["arrowdown"], description: "Move to Revising, next problem", scope: "revision-session" },
  { id: "session.confident", keys: ["arrowright"], description: "Mark Confident, next problem", scope: "revision-session" },

  // Todos
  { id: "todos.down", keys: ["j"], description: "Next todo", scope: "todos" },
  { id: "todos.up", keys: ["k"], description: "Previous todo", scope: "todos" },
  { id: "todos.toggle", keys: ["x"], description: "Toggle done", scope: "todos" },
  { id: "todos.edit", keys: ["e"], description: "Edit todo", scope: "todos" },
  { id: "todos.delete", keys: ["delete", "backspace"], description: "Delete todo", scope: "todos" },
  { id: "todos.link-problem", keys: ["mod+l"], description: "Link to a problem", scope: "todos" },

  // Dashboard
  { id: "dashboard.window-today", keys: ["1"], description: "Window: Today", scope: "dashboard" },
  { id: "dashboard.window-7d", keys: ["2"], description: "Window: 7 days", scope: "dashboard" },
  { id: "dashboard.window-30d", keys: ["3"], description: "Window: 30 days", scope: "dashboard" },
  { id: "dashboard.window-90d", keys: ["4"], description: "Window: 90 days", scope: "dashboard" },
  { id: "dashboard.window-1y", keys: ["5"], description: "Window: 1 year", scope: "dashboard" },
  { id: "dashboard.window-all", keys: ["6"], description: "Window: All time", scope: "dashboard" },

  // Dialogs
  { id: "dialog.submit", keys: ["mod+enter"], description: "Submit", scope: "dialogs", allowInInput: true },
  { id: "dialog.submit-another", keys: ["mod+shift+enter"], description: "Submit & add another (quick add)", scope: "dialogs", allowInInput: true },
] as const satisfies readonly ShortcutDef[]

export type Shortcut = (typeof SHORTCUTS)[number]
export type ShortcutId = Shortcut["id"]

const BY_ID = new Map<string, ShortcutDef>(SHORTCUTS.map((s) => [s.id, s]))

export function getShortcut(id: ShortcutId): ShortcutDef {
  const def = BY_ID.get(id)
  if (!def) throw new Error(`Unknown shortcut: ${id}`)
  return def
}
