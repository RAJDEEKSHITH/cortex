import { useState } from "react"
import { Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Kbd } from "@/components/common/kbd"
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { errorMessage } from "@/lib/api"
import { useDebouncedValue } from "@/lib/use-debounced-value"
import { useSearch } from "./hooks/use-search"
import { matchesPaletteQuery } from "./palette-filter"
import { ProblemCommandItem } from "./problem-command-item"
import { readRecentProblems } from "./recent-problems"
import { usePaletteCommands, type PaletteCommand } from "./use-palette-commands"

interface PaletteBodyProps {
  onRun: (command: Pick<PaletteCommand, "run" | "afterClose">) => void
  onNewContest: () => void
}

/** Mounted only while the palette is open, so query, selection and "recent" start fresh. */
export function PaletteBody({ onRun, onNewContest }: PaletteBodyProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [recent] = useState(readRecentProblems)
  const trimmed = query.trim()
  const searchText = useDebouncedValue(trimmed, 150)
  const search = useSearch(searchText)
  const { navigation, actions } = usePaletteCommands({ onNewContest })

  const typing = trimmed !== ""
  const results = typing && searchText !== "" ? (search.data ?? []) : []
  const searching = typing && (searchText !== trimmed || search.isFetching) && results.length === 0
  const recentShown = typing ? [] : recent
  const actionsShown = actions.filter((c) => matchesPaletteQuery(trimmed, c.label, c.keywords))
  const navShown = navigation.filter((c) => matchesPaletteQuery(trimmed, c.label, c.keywords))

  const values = [
    ...recentShown.map((p) => `recent:${p.id}`),
    ...results.map((p) => `problem:${p.id}`),
    ...actionsShown.map((c) => c.value),
    ...navShown.map((c) => c.value),
  ]
  // Selection snaps back to the first row whenever the rows change (search results arrive
  // after the debounce, so cmdk's own "select first on type" would land on a stale row).
  const listKey = values.join("|")
  const [selection, setSelection] = useState({ key: "", value: "" })
  const selected = selection.key === listKey ? selection.value : (values[0] ?? "")

  const openProblem = (id: number) => onRun({ run: () => void navigate(`/problems/${id}`) })

  return (
    <Command
      shouldFilter={false}
      // cmdk's ctrl+j/k/n/p bindings would swallow mod+k (it closes the palette).
      vimBindings={false}
      loop
      value={selected}
      onValueChange={(value) => setSelection({ key: listKey, value })}
      className="rounded-none! p-0"
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search problems, notes, solutions — or type a command…"
        aria-label="Search problems or commands"
      />
      <CommandList className="mt-1 max-h-[min(26rem,60svh)] border-t p-1">
        {recentShown.length > 0 && (
          <CommandGroup heading="Recent">
            {recentShown.map((p) => (
              <ProblemCommandItem
                key={p.id}
                value={`recent:${p.id}`}
                problem={p}
                recent
                onSelect={() => openProblem(p.id)}
              />
            ))}
          </CommandGroup>
        )}
        {typing && (results.length > 0 || searching || search.isError) && (
          <CommandGroup heading="Problems">
            {results.map((p) => (
              <ProblemCommandItem
                key={p.id}
                value={`problem:${p.id}`}
                problem={p}
                snippet={p.snippet}
                onSelect={() => openProblem(p.id)}
              />
            ))}
            {searching && (
              <div className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 motion-safe:animate-spin" /> Searching…
              </div>
            )}
            {search.isError && results.length === 0 && (
              <div className="px-2 py-2 text-sm text-destructive">
                Search failed — {errorMessage(search.error)}
              </div>
            )}
          </CommandGroup>
        )}
        <CommandSection heading="Actions" commands={actionsShown} onRun={onRun} />
        <CommandSection heading="Navigate" commands={navShown} onRun={onRun} />
        {values.length === 0 && !searching && !search.isError && (
          <p className="px-2 py-10 text-center text-sm text-muted-foreground">
            Nothing matches “{trimmed}”.
          </p>
        )}
      </CommandList>
      <PaletteFooter />
    </Command>
  )
}

interface CommandSectionProps {
  heading: string
  commands: PaletteCommand[]
  onRun: PaletteBodyProps["onRun"]
}

function CommandSection({ heading, commands, onRun }: CommandSectionProps) {
  if (commands.length === 0) return null
  return (
    <CommandGroup heading={heading}>
      {commands.map((command) => {
        const Icon = command.icon
        return (
          <CommandItem
            key={command.value}
            value={command.value}
            onSelect={() => onRun(command)}
            className="gap-2.5 py-2"
          >
            <Icon className="text-muted-foreground" />
            <span className="flex-1 truncate">{command.label}</span>
            {command.shortcutId && (
              <CommandShortcut className="tracking-normal">
                <ShortcutKbd id={command.shortcutId} />
              </CommandShortcut>
            )}
          </CommandItem>
        )
      })}
    </CommandGroup>
  )
}

function PaletteFooter() {
  return (
    <div className="flex items-center gap-4 border-t px-3 py-2 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <Kbd keys="arrowup" />
        <Kbd keys="arrowdown" /> navigate
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Kbd keys="enter" /> open
      </span>
      <span className="ml-auto inline-flex items-center gap-1.5">
        <Kbd keys="escape" /> close
      </span>
    </div>
  )
}
