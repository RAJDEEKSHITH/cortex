import { useEffect, useState } from "react"
import { useBlocker } from "react-router-dom"
import { ConfirmDialog } from "@/components/common/confirm-dialog"

interface UnsavedChangesGuardProps {
  /** Autosaved notes not stored yet — saved before leaving. */
  notesDirty: boolean
  flushNotes: () => Promise<boolean>
  /** An explicit-save editor (a solution) has changes — leaving asks to discard them. */
  editsDirty?: boolean
}

type Prompt = "notes-failed" | "discard-edits"

const PROMPTS = {
  "notes-failed": {
    title: "Your notes couldn't be saved",
    description: "Leave anyway and lose the latest changes, or stay and try again.",
    confirmLabel: "Leave without saving",
  },
  "discard-edits": {
    title: "Discard your unsaved solution?",
    description: "The approach you're editing has changes that aren't saved.",
    confirmLabel: "Discard and leave",
  },
} as const

/**
 * One per page (React Router allows a single blocker). Leaving the page saves pending notes first; it only asks when that fails or when a solution
 * edit would be lost. Closing / reloading the tab gets the browser's own "leave site?" prompt.
 */
export function UnsavedChangesGuard({
  notesDirty,
  flushNotes,
  editsDirty = false,
}: UnsavedChangesGuardProps) {
  const dirty = notesDirty || editsDirty
  const blocker = useBlocker(dirty)
  const [prompt, setPrompt] = useState<Prompt | null>(null)

  useEffect(() => {
    if (blocker.state !== "blocked") return
    let cancelled = false
    void flushNotes().then((saved) => {
      if (cancelled) return
      if (!saved) setPrompt("notes-failed")
      else if (editsDirty) setPrompt("discard-edits")
      else blocker.proceed()
    })
    return () => {
      cancelled = true
    }
  }, [blocker, flushNotes, editsDirty])

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  const shown = PROMPTS[prompt ?? "notes-failed"]
  return (
    <ConfirmDialog
      open={prompt !== null}
      onOpenChange={(open) => {
        if (open) return
        setPrompt(null)
        if (blocker.state === "blocked") blocker.reset()
      }}
      title={shown.title}
      description={shown.description}
      confirmLabel={shown.confirmLabel}
      destructive
      onConfirm={() => {
        setPrompt(null)
        if (blocker.state === "blocked") blocker.proceed()
      }}
    />
  )
}
