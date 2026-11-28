import type { KeyboardEvent, ReactNode } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export interface SegmentOption<T extends string> {
  value: T
  label: ReactNode
  /** Extra classes while selected (e.g. a tone color for difficulty/outcome). */
  pressedClassName?: string
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[]
  value: T | null
  onChange: (value: T | null) => void
  /** Clicking the selected segment clears it. */
  allowDeselect?: boolean
  /** `1`…`n` pick the n-th option while the control has focus. */
  numberKeys?: boolean
  "aria-label": string
  id?: string
  className?: string
}

/** Segment item classes, shared with the dashboard window pills so both toggles look the same. */
export const SEGMENT_ITEM_CLASS =
  "px-3 text-muted-foreground transition-[color,background-color,box-shadow] duration-150 hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm dark:aria-pressed:bg-secondary"

/** Single-choice pill group (Easy / Medium / Hard, outcomes, Practice / Contest). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  allowDeselect = false,
  numberKeys = false,
  id,
  className,
  ...aria
}: SegmentedControlProps<T>) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!numberKeys || event.ctrlKey || event.metaKey || event.altKey) return
    const option = options[Number(event.key) - 1]
    if (!option) return
    event.preventDefault()
    onChange(option.value)
  }

  return (
    <ToggleGroup
      id={id}
      aria-label={aria["aria-label"]}
      value={value ? [value] : []}
      onValueChange={(values: unknown[]) => {
        const next = options.find((o) => o.value === values[0])?.value ?? null
        if (next === null && !allowDeselect) return
        onChange(next)
      }}
      onKeyDown={onKeyDown}
      spacing={0.5}
      className={cn("rounded-lg bg-muted p-0.5", className)}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          size="sm"
          className={cn(SEGMENT_ITEM_CLASS, value === option.value && option.pressedClassName)}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
