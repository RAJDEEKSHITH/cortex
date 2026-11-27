import { useMemo, useState } from "react"
import type { ContestListItem } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { PlatformBadge } from "@/components/common/platform-badge"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { escapeKeepsSelection } from "@/lib/combobox"
import { useContests } from "./hooks/use-contests"

interface ContestOption {
  value: number
  label: string
  contest: ContestListItem
}

interface ContestSelectProps {
  value: number | null
  onChange: (value: number | null) => void
  id?: string
}

/** Searchable contest select, newest first. */
export function ContestSelect({ value, onChange, id }: ContestSelectProps) {
  const contests = useContests()
  const [open, setOpen] = useState(false)
  const options = useMemo<ContestOption[]>(
    () => (contests.data ?? []).map((c) => ({ value: c.id, label: c.name, contest: c })),
    [contests.data]
  )
  const selected = options.find((o) => o.value === value) ?? null

  return (
    <Combobox
      autoHighlight
      open={open}
      onOpenChange={setOpen}
      items={options}
      value={selected}
      onValueChange={(option: ContestOption | null) => onChange(option?.value ?? null)}
      isItemEqualToValue={(a: ContestOption, b: ContestOption) => a.value === b.value}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={contests.isPending ? "Loading contests…" : "Pick a contest"}
        showClear={selected !== null}
        onKeyDown={escapeKeepsSelection(open)}
      />
      <ComboboxContent>
        <ComboboxEmpty>No contest matches — create one with “New contest”.</ComboboxEmpty>
        <ComboboxList>
          {(option: ContestOption) => (
            <ComboboxItem key={option.value} value={option}>
              <PlatformBadge platform={option.contest.platform} />
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              <DateText value={option.contest.date} className="text-xs text-muted-foreground" />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
