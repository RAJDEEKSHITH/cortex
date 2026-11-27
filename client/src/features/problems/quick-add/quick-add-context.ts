import { createContext, useContext } from "react"

/** Opens the quick-add dialog owned by AppShell (pages' "New problem" buttons, empty states). */
export const QuickAddContext = createContext<(() => void) | null>(null)

export function useOpenQuickAdd(): () => void {
  const open = useContext(QuickAddContext)
  if (!open) throw new Error("useOpenQuickAdd must be used inside AppShell")
  return open
}
