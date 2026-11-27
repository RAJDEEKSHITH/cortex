import { MISTAKE_GROUPS, MISTAKE_IDS, MISTAKES, type MistakeId } from "@cortex/shared"
import {
  GroupedMultiPicker,
  type PickerGroup,
  type PickerItem,
} from "@/components/common/grouped-multi-picker"

const GROUP_NAME = Object.fromEntries(MISTAKE_GROUPS.map((g) => [g.id, g.name]))

const ITEM_BY_ID = Object.fromEntries(
  MISTAKE_IDS.map((id) => {
    const mistake = MISTAKES[id]
    return [
      id,
      {
        value: id,
        label: mistake.name,
        group: GROUP_NAME[mistake.groupId] ?? "",
        hint: mistake.description,
      },
    ]
  })
) as Record<MistakeId, PickerItem<MistakeId>>

const GROUPS: PickerGroup<MistakeId>[] = MISTAKE_GROUPS.map((group) => ({
  label: group.name,
  items: group.mistakes.map((m) => ITEM_BY_ID[m.id]),
}))

interface MistakePickerProps {
  value: readonly MistakeId[]
  onChange: (value: MistakeId[]) => void
  id?: string
}

export function MistakePicker({ value, onChange, id }: MistakePickerProps) {
  return (
    <GroupedMultiPicker
      id={id}
      groups={GROUPS}
      itemByValue={ITEM_BY_ID}
      value={value}
      onChange={onChange}
      placeholder="What went wrong? — e.g. “overflow”, “edge case”"
      emptyText="No mistake matches"
    />
  )
}
