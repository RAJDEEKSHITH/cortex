import { useEffect, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { useLocation } from "react-router-dom"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { Kbd } from "@/components/common/kbd"
import { wantsTodoInputFocus } from "./focus-request"
import { useCreateTodo } from "./hooks/use-todos"

/** "Add a todo…" — Enter adds it to the top of the active list and keeps focus for the next. */
export function TodoInput({ onAdded }: { onAdded?: () => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [text, setText] = useState("")
  const create = useCreateTodo()

  useShortcut("global.focus-search", () => ref.current?.focus())

  const location = useLocation()
  const focusOnArrival = wantsTodoInputFocus(location.state)
  useEffect(() => {
    if (focusOnArrival) ref.current?.focus()
  }, [focusOnArrival, location.key])

  function add() {
    const value = text.trim()
    if (value === "" || create.isPending) return
    create.mutate({ text: value }, { onSuccess: () => onAdded?.() })
    setText("")
  }

  return (
    <div className="relative">
      <Plus className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={ref}
        aria-label="Add a todo"
        placeholder="Add a todo…"
        value={text}
        maxLength={500}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            add()
          } else if (e.key === "Escape") {
            setText("")
            e.currentTarget.blur()
          }
        }}
        className="h-10 w-full rounded-xl border border-input bg-card pr-24 pl-9 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1 text-xs text-muted-foreground">
        {text.trim() ? (
          <>
            <Kbd keys="enter" /> to add
          </>
        ) : (
          <ShortcutKbd id="global.focus-search" />
        )}
      </span>
    </div>
  )
}
