import { useRef } from "react"
import { cn } from "@/lib/utils"

interface TodoTextProps {
  text: string
  done: boolean
  editing: boolean
  onStartEdit: () => void
  /** New text, or null when cancelled. */
  onEndEdit: (text: string | null) => void
}

/** The todo's text; double-click (or `e`) edits inline — Enter / blur saves, Esc cancels. */
export function TodoText({ text, done, editing, onStartEdit, onEndEdit }: TodoTextProps) {
  // Esc ends editing and unmounts the input, which also fires blur: don't save after a cancel.
  const finished = useRef(false)

  if (editing) {
    return (
      <input
        aria-label="Todo text"
        defaultValue={text}
        maxLength={500}
        autoFocus
        onFocus={(e) => {
          finished.current = false
          e.currentTarget.select()
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== "Escape") return
          e.preventDefault()
          finished.current = true
          onEndEdit(e.key === "Enter" ? e.currentTarget.value : null)
        }}
        onBlur={(e) => {
          if (!finished.current) onEndEdit(e.currentTarget.value)
        }}
        className="h-7 min-w-0 flex-1 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      />
    )
  }

  return (
    <span
      onDoubleClick={onStartEdit}
      className={cn(
        "min-w-0 flex-1 truncate text-sm transition-colors duration-150",
        done && "text-muted-foreground line-through decoration-muted-foreground/60"
      )}
    >
      {text}
    </span>
  )
}
