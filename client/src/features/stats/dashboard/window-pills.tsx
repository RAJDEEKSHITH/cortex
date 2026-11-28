import { WINDOW_LABELS, WINDOWS, type StatsWindow } from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { SEGMENT_ITEM_CLASS } from "@/components/common/segmented-control"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import type { ShortcutId } from "@/features/shortcuts/registry"

const PILL_LABELS: Record<StatsWindow, string> = {
  today: "Today",
  "7d": "7d",
  "30d": "30d",
  "90d": "90d",
  "1y": "1y",
  all: "All",
}

const SHORTCUTS: Record<StatsWindow, ShortcutId> = {
  today: "dashboard.window-today",
  "7d": "dashboard.window-7d",
  "30d": "dashboard.window-30d",
  "90d": "dashboard.window-90d",
  "1y": "dashboard.window-1y",
  all: "dashboard.window-all",
}

interface WindowPillsProps {
  value: StatsWindow
  onChange: (value: StatsWindow) => void
}

/** Today / 7d / 30d / 90d / 1y / All — keys `1`–`6`; styled like the source toggle next to it. */
export function WindowPills({ value, onChange }: WindowPillsProps) {
  useShortcut(SHORTCUTS.today, () => onChange("today"))
  useShortcut(SHORTCUTS["7d"], () => onChange("7d"))
  useShortcut(SHORTCUTS["30d"], () => onChange("30d"))
  useShortcut(SHORTCUTS["90d"], () => onChange("90d"))
  useShortcut(SHORTCUTS["1y"], () => onChange("1y"))
  useShortcut(SHORTCUTS.all, () => onChange("all"))

  return (
    <ToggleGroup
      aria-label="Time window"
      value={[value]}
      onValueChange={(values: unknown[]) => {
        const next = WINDOWS.find((w) => w === values[0])
        if (next) onChange(next)
      }}
      spacing={0.5}
      className="rounded-lg bg-muted p-0.5"
    >
      {WINDOWS.map((w) => (
        <Hint
          key={w}
          content={
            <span className="inline-flex items-center gap-2">
              {WINDOW_LABELS[w]}
              <ShortcutKbd id={SHORTCUTS[w]} />
            </span>
          }
        >
          <ToggleGroupItem value={w} size="sm" className={`${SEGMENT_ITEM_CLASS} tabular-nums`}>
            {PILL_LABELS[w]}
          </ToggleGroupItem>
        </Hint>
      ))}
    </ToggleGroup>
  )
}
