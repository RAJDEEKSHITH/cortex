import { cn } from "@/lib/utils"
import type { ShortcutId } from "./registry"
import { ShortcutKbd } from "./shortcut-kbd"

export interface KeyHint {
  ids: ShortcutId[]
  label: string
}

interface KeyHintsProps {
  hints: KeyHint[]
  className?: string
}

/** Quiet legend of a page's main keys (the full list is behind `?`). Hidden on narrow widths. */
export function KeyHints({ hints, className }: KeyHintsProps) {
  return (
    <p className={cn("hidden items-center gap-4 text-xs text-muted-foreground lg:flex", className)}>
      {hints.map(({ ids, label }) => (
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
