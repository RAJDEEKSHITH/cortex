import {
  PATTERN_CATEGORY_BY_ID,
  PATTERN_CATEGORY_IDS,
  PATTERNS,
  PATTERN_IDS,
  type PatternId,
} from "@cortex/shared"
import {
  GroupedMultiPicker,
  type PickerGroup,
  type PickerItem,
} from "@/components/common/grouped-multi-picker"

// Built once: the picker compares selections by value, but stable objects keep renders cheap.
const ITEM_BY_ID = Object.fromEntries(
  PATTERN_IDS.map((id) => {
    const pattern = PATTERNS[id]
    const group = PATTERN_CATEGORY_BY_ID[pattern.categoryId].name
    return [id, { value: id, label: pattern.name, group }]
  })
) as Record<PatternId, PickerItem<PatternId>>

const GROUPS: PickerGroup<PatternId>[] = PATTERN_CATEGORY_IDS.map((categoryId) => {
  const category = PATTERN_CATEGORY_BY_ID[categoryId]
  return { label: category.name, items: category.patternIds.map((id) => ITEM_BY_ID[id]) }
})

interface PatternPickerProps {
  value: readonly PatternId[]
  onChange: (value: PatternId[]) => void
  id?: string
  invalid?: boolean
}

/** Pattern multi-select grouped by category; typing matches category and pattern names. */
export function PatternPicker({ value, onChange, id, invalid }: PatternPickerProps) {
  return (
    <GroupedMultiPicker
      id={id}
      invalid={invalid}
      groups={GROUPS}
      itemByValue={ITEM_BY_ID}
      value={value}
      onChange={onChange}
      placeholder="Search patterns — e.g. “dp bitmask”, “sliding”"
      emptyText="No pattern matches"
      renderChip={(item) => (
        <>
          <span className="text-muted-foreground">{item.group} · </span>
          {item.label}
        </>
      )}
    />
  )
}
