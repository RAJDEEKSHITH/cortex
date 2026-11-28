import { useState } from "react"
import type { ProblemListItem } from "@cortex/shared"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { PlatformBadge } from "@/components/common/platform-badge"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { useProblemList } from "@/features/problems/hooks/use-problems"
import { useDebouncedValue } from "@/lib/use-debounced-value"

const MAX_RESULTS = 8

interface ProblemLinkPickerProps {
  onPick: (problem: ProblemListItem) => void
  onCancel: () => void
}

/** Inline "link a problem" search (`mod+l` on a todo); Esc / click away cancels. */
export function ProblemLinkPicker({ onPick, onCancel }: ProblemLinkPickerProps) {
  const [query, setQuery] = useState("")
  const q = useDebouncedValue(query.trim())
  // Empty query → most recently logged problems, so linking "the one I just did" is one key.
  const list = useProblemList({ q: q || undefined })
  const items = list.data?.pages[0]?.items.slice(0, MAX_RESULTS) ?? []

  return (
    <Combobox
      autoHighlight
      defaultOpen
      items={items}
      filter={null}
      inputValue={query}
      onInputValueChange={setQuery}
      onValueChange={(problem: ProblemListItem | null) => problem && onPick(problem)}
      onOpenChange={(open, { reason }) => {
        if (!open && reason !== "item-press" && reason !== "list-navigation") onCancel()
      }}
      itemToStringLabel={(problem: ProblemListItem) => problem.title}
      isItemEqualToValue={(a: ProblemListItem, b: ProblemListItem) => a.id === b.id}
    >
      <ComboboxInput
        autoFocus
        aria-label="Search problems to link"
        placeholder="Link a problem — type to search…"
        showTrigger={false}
        className="h-7 w-full"
      />
      <ComboboxContent>
        <ComboboxEmpty>{list.isPending ? "Searching…" : "No problem matches"}</ComboboxEmpty>
        <ComboboxList>
          {(problem: ProblemListItem) => (
            <ComboboxItem key={problem.id} value={problem}>
              <PlatformBadge platform={problem.platform} />
              <span className="min-w-0 flex-1 truncate">{problem.title}</span>
              <DifficultyBadge
                platform={problem.platform}
                difficultyLabel={problem.difficultyLabel}
                rating={problem.rating}
              />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
