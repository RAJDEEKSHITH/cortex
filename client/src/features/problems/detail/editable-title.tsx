import { useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"

interface EditableTitleProps {
  value: string
  onSave: (value: string) => void
  className?: string
}

const MAX_TITLE = 300

/** Page title that turns into an input on click: Enter / blur saves, Escape cancels. */
export function EditableTitle({ value, onSave, className }: EditableTitleProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    if (draft === null) return
    const next = draft.trim()
    setDraft(null)
    if (next !== "" && next !== value) onSave(next)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      commit()
    } else if (event.key === "Escape") {
      // Keep Escape from also closing/leaving anything around the page.
      event.stopPropagation()
      setDraft(null)
    }
  }

  const text = "text-2xl font-semibold tracking-tight"

  if (draft !== null) {
    return (
      <input
        autoFocus
        aria-label="Problem title"
        value={draft}
        maxLength={MAX_TITLE}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
        onFocus={(e) => e.currentTarget.select()}
        className={cn(
          text,
          "-mx-2 w-full min-w-0 rounded-lg bg-muted/60 px-2 py-0.5 outline-none ring-2 ring-ring/40",
          draft.trim() === "" && "ring-destructive/50",
          className
        )}
      />
    )
  }

  return (
    <h1 className={cn(text, "min-w-0", className)}>
      <button
        type="button"
        title="Click to rename"
        onClick={() => setDraft(value)}
        className="-mx-2 max-w-full rounded-lg px-2 py-0.5 text-left text-balance transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {value}
      </button>
    </h1>
  )
}
