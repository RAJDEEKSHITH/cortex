import type { ShortcutId } from "@/features/shortcuts/registry"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"

const HINTS: { ids: ShortcutId[]; label: string }[] = [
  { ids: ["board.down", "board.up", "board.left", "board.right"], label: "select" },
  { ids: ["board.move-left", "board.move-right"], label: "move" },
  { ids: ["board.remove"], label: "remove" },
]

/** Quiet legend of the board keys (the full list is behind `?`). */
export function BoardKeyHints() {
  return (
    <p className="hidden items-center gap-4 text-xs text-muted-foreground lg:flex">
      {HINTS.map(({ ids, label }) => (
        <span key={label} className="inline-flex items-center gap-1">
          {ids.map((id) => (
            <ShortcutKbd key={id} id={id} />
          ))}
          <span className="ml-0.5">{label}</span>
        </span>
      ))}
    </p>
  )
}
