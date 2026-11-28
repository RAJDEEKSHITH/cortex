import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"

const DEBOUNCE_MS = 200

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
}

/** Search (title, key insight, notes, solutions — full text on the server), debounced into the URL; `/` focuses it, Escape clears and leaves it. */
export function SearchInput({ value, onChange }: SearchInputProps) {
  const ref = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(value)
  const [synced, setSynced] = useState(value)

  // The URL changed from outside (Clear all, back button) → show it.
  if (value !== synced) {
    setSynced(value)
    setText(value)
  }

  useEffect(() => {
    if (text === value) return
    const id = window.setTimeout(() => onChange(text), DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [text, value, onChange])

  useShortcut("global.focus-search", () => ref.current?.focus())

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={ref}
        type="search"
        aria-label="Search problems"
        placeholder="Search titles, notes, solutions…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return
          setText("")
          onChange("")
          e.currentTarget.blur()
        }}
        className="h-8 w-full rounded-lg border border-input bg-transparent pr-14 pl-8 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 [&::-webkit-search-cancel-button]:hidden"
      />
      <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText("")
              onChange("")
            }}
            className="rounded p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <ShortcutKbd id="global.focus-search" />
        )}
      </span>
    </div>
  )
}
