import { Kbd } from "@/components/common/kbd"
import { getShortcut, type ShortcutId } from "./registry"

interface ShortcutKbdProps {
  id: ShortcutId
  tone?: "default" | "inverse"
  className?: string
}

/** Renders a registry shortcut's keys — use this for hints so they never drift from bindings. */
export function ShortcutKbd({ id, tone, className }: ShortcutKbdProps) {
  const def = getShortcut(id)
  return <Kbd keys={[...def.keys]} sequence={def.sequence} tone={tone} className={className} />
}
