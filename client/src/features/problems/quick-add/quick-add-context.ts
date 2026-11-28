import { createContext, useContext } from "react"
import type { QuickAddForm } from "./form"

/** Fields a page can fill in before the form opens (contest page → "Add problem"). */
export type QuickAddPrefill = Partial<
  Pick<QuickAddForm, "platform" | "source" | "contestId" | "contestResult" | "date">
>

export type OpenQuickAdd = (prefill?: QuickAddPrefill) => void

/** Opens the quick-add dialog owned by AppShell (pages' "New problem" buttons, empty states). */
export const QuickAddContext = createContext<OpenQuickAdd | null>(null)

export function useOpenQuickAdd(): OpenQuickAdd {
  const open = useContext(QuickAddContext)
  if (!open) throw new Error("useOpenQuickAdd must be used inside AppShell")
  return open
}
