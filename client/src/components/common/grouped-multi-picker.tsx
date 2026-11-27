import { useState, type ReactNode } from "react"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { escapeKeepsSelection } from "@/lib/combobox"
import { cn } from "@/lib/utils"

export interface PickerItem<V extends string> {
  value: V
  label: string
  group: string
  /** Secondary text in the list (e.g. a mistake's description). */
  hint?: string
}

export interface PickerGroup<V extends string> {
  label: string
  items: readonly PickerItem<V>[]
}

interface GroupedMultiPickerProps<V extends string> {
  groups: readonly PickerGroup<V>[]
  /** Stable item objects by value (selection is compared by value). */
  itemByValue: Record<V, PickerItem<V>>
  value: readonly V[]
  onChange: (value: V[]) => void
  placeholder: string
  emptyText: string
  renderChip?: (item: PickerItem<V>) => ReactNode
  id?: string
  invalid?: boolean
  className?: string
}

/** Every word of the query must appear in the group name, item name or id ("dp bit" → Bitmask DP). */
function matches(item: PickerItem<string>, query: string): boolean {
  const haystack = `${item.group} ${item.label} ${item.value}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}

/** Multi-select combobox grouped by category, type-to-filter, selection shown as chips. */
export function GroupedMultiPicker<V extends string>({
  groups,
  itemByValue,
  value,
  onChange,
  placeholder,
  emptyText,
  renderChip = (item) => item.label,
  id,
  invalid,
  className,
}: GroupedMultiPickerProps<V>) {
  const anchor = useComboboxAnchor()
  const [open, setOpen] = useState(false)

  return (
    <Combobox
      multiple
      autoHighlight
      open={open}
      onOpenChange={setOpen}
      items={groups}
      value={value.map((v) => itemByValue[v])}
      onValueChange={(items: PickerItem<V>[]) => onChange(items.map((item) => item.value))}
      itemToStringLabel={(item: PickerItem<V>) => item.label}
      isItemEqualToValue={(a: PickerItem<V>, b: PickerItem<V>) => a.value === b.value}
      filter={(item: PickerItem<V>, query: string) => matches(item, query)}
    >
      <ComboboxChips ref={anchor} className={cn("min-h-9", className)}>
        <ComboboxValue>
          {(selected: PickerItem<V>[]) => (
            <>
              {selected.map((item) => (
                <ComboboxChip key={item.value} className="max-w-full min-w-0">
                  <span className="min-w-0 truncate">{renderChip(item)}</span>
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                onKeyDown={escapeKeepsSelection(open)}
                aria-invalid={invalid || undefined}
                placeholder={selected.length === 0 ? placeholder : undefined}
                className="h-6 bg-transparent placeholder:text-muted-foreground"
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(group: PickerGroup<V>) => (
            <ComboboxGroup key={group.label} items={[...group.items]}>
              <ComboboxLabel className="sticky top-0 z-10 bg-popover font-medium">
                {group.label}
              </ComboboxLabel>
              <ComboboxCollection>
                {(item: PickerItem<V>) => (
                  <ComboboxItem key={item.value} value={item} className="items-start">
                    <span className="min-w-0">
                      <span className="block truncate">{item.label}</span>
                      {item.hint && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.hint}
                        </span>
                      )}
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
