import { useMemo, useRef, useState } from "react"
import { Search, SearchX } from "lucide-react"
import { EmptyState } from "@/components/common/empty-state"
import { PageHeader } from "@/components/common/page-header"
import { Input } from "@/components/ui/input"
import { SHORTCUTS } from "@/features/shortcuts/registry"
import { filterShortcuts } from "@/features/shortcuts/search"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { ShortcutList } from "@/features/shortcuts/shortcut-list"

export function ShortcutsPage() {
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(() => filterShortcuts(query), [query])

  useShortcut("global.focus-search", () => inputRef.current?.focus())

  return (
    <>
      <PageHeader
        title="Keyboard shortcuts"
        description={`${SHORTCUTS.length} shortcuts — everything you can do without the mouse.`}
      />

      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.preventDefault()
              setQuery("")
            }
          }}
          placeholder="Search by action or key…"
          aria-label="Search shortcuts"
          className="h-9 pr-10 pl-8"
        />
        <ShortcutKbd
          id="global.focus-search"
          className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
        />
      </div>

      {results.length > 0 ? (
        <ShortcutList shortcuts={results} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="No shortcuts match"
          description={`Nothing matches “${query}”. Try a key like “g” or a word like “revision”.`}
        />
      )}
    </>
  )
}
