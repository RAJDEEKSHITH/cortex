import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { escapeKeepsSelection } from "@/lib/combobox"
import { useTags } from "./hooks/use-problems"

interface TagOption {
  value: string
  count?: number
  create?: boolean
}

const MAX_TAGS = 20
const MAX_TAG_LENGTH = 32

/** Same normalisation as the server's `tagSchema` (trim + lowercase, no commas). */
function normalizeTag(raw: string): string {
  return raw.replace(/,/g, " ").trim().toLowerCase().slice(0, MAX_TAG_LENGTH)
}

interface TagInputProps {
  value: readonly string[]
  onChange: (value: string[]) => void
  id?: string
}

/** Free-form tag chips: Enter/comma adds, suggestions from `/api/tags`, Backspace removes. */
export function TagInput({ value, onChange, id }: TagInputProps) {
  const anchor = useComboboxAnchor()
  const tags = useTags()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const draft = normalizeTag(query)

  const items = useMemo<TagOption[]>(() => {
    const suggestions = (tags.data ?? [])
      .filter((t) => !value.includes(t.tag) && (draft === "" || t.tag.includes(draft)))
      .map((t) => ({ value: t.tag, count: t.count }))
    const known =
      draft === "" || value.includes(draft) || suggestions.some((s) => s.value === draft)
    return known ? suggestions : [{ value: draft, create: true }, ...suggestions]
  }, [tags.data, value, draft])

  function add(tag: string) {
    if (tag === "" || value.includes(tag) || value.length >= MAX_TAGS) return
    onChange([...value, tag])
  }

  function onKeyDown(event: Parameters<ReturnType<typeof escapeKeepsSelection>>[0]) {
    escapeKeepsSelection(open)(event)
    if (event.key !== ",") return
    event.preventDefault()
    add(draft)
    setQuery("")
  }

  return (
    <Combobox
      multiple
      autoHighlight
      open={open}
      onOpenChange={setOpen}
      items={items}
      filteredItems={items}
      value={value.map((tag) => ({ value: tag }))}
      onValueChange={(selected: TagOption[]) => {
        onChange([...new Set(selected.map((t) => normalizeTag(t.value)).filter(Boolean))])
        setQuery("")
      }}
      inputValue={query}
      onInputValueChange={setQuery}
      itemToStringLabel={(t: TagOption) => t.value}
      isItemEqualToValue={(a: TagOption, b: TagOption) => a.value === b.value}
    >
      <ComboboxChips ref={anchor} className="min-h-9">
        <ComboboxValue>
          {(selected: TagOption[]) => (
            <>
              {selected.map((t) => (
                <ComboboxChip key={t.value}>#{t.value}</ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                onKeyDown={onKeyDown}
                placeholder={selected.length === 0 ? "Add tags — Enter or comma" : undefined}
                className="h-6 bg-transparent placeholder:text-muted-foreground"
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      {items.length > 0 && (
        <ComboboxContent anchor={anchor}>
          <ComboboxList>
            {(t: TagOption) => (
              <ComboboxItem key={`${t.create ? "+" : ""}${t.value}`} value={t}>
                {t.create ? (
                  <>
                    <Plus className="text-muted-foreground" />
                    Add “{t.value}”
                  </>
                ) : (
                  <>
                    <span className="flex-1 truncate">#{t.value}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{t.count}</span>
                  </>
                )}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      )}
    </Combobox>
  )
}
