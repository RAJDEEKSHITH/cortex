import { useState } from "react"
import { PLATFORM_BY_ID, PLATFORMS, type PlatformId } from "@cortex/shared"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { PlatformBadge } from "@/components/common/platform-badge"
import { escapeKeepsSelection } from "@/lib/combobox"

interface PlatformOption {
  value: PlatformId
  label: string
}

const OPTIONS: PlatformOption[] = PLATFORMS.map((p) => ({ value: p.id, label: p.name }))
const OPTION_BY_ID = Object.fromEntries(OPTIONS.map((o) => [o.value, o])) as Record<
  PlatformId,
  PlatformOption
>

interface PlatformSelectProps {
  value: PlatformId
  onChange: (value: PlatformId) => void
  id?: string
}

/** Searchable platform select (type "cf", "leet", …). */
export function PlatformSelect({ value, onChange, id }: PlatformSelectProps) {
  const [open, setOpen] = useState(false)
  return (
    <Combobox
      autoHighlight
      open={open}
      onOpenChange={setOpen}
      items={OPTIONS}
      value={OPTION_BY_ID[value]}
      onValueChange={(option: PlatformOption | null) => {
        if (option) onChange(option.value)
      }}
      isItemEqualToValue={(a: PlatformOption, b: PlatformOption) => a.value === b.value}
      filter={(option: PlatformOption, query: string) => {
        const q = query.trim().toLowerCase()
        const p = PLATFORM_BY_ID[option.value]
        return q === "" || p.name.toLowerCase().includes(q) || p.short.toLowerCase().includes(q)
      }}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder="Platform"
        onKeyDown={escapeKeepsSelection(open)}
      />
      <ComboboxContent>
        <ComboboxEmpty>No platform matches</ComboboxEmpty>
        <ComboboxList>
          {(option: PlatformOption) => (
            <ComboboxItem key={option.value} value={option}>
              <PlatformBadge platform={option.value} />
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
