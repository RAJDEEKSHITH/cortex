import { formatKeyPart, splitCombo } from "@/lib/keys"
import { SCOPE_LABELS, SHORTCUTS, type ShortcutDef, type ShortcutScope } from "./registry"

function haystack(def: ShortcutDef): string {
  const raw = def.keys.join(" ")
  const pretty = def.keys.map((combo) => splitCombo(combo).map(formatKeyPart).join(" ")).join(" ")
  return `${def.description} ${SCOPE_LABELS[def.scope]} ${raw} ${pretty}`.toLowerCase()
}

const INDEX: readonly { def: ShortcutDef; text: string }[] = SHORTCUTS.map((def) => ({
  def,
  text: haystack(def),
}))

/** Shortcuts in `scopes` whose description, scope or keys contain every word of `query`. */
export function filterShortcuts(query: string, scopes?: readonly ShortcutScope[]): ShortcutDef[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return INDEX.filter(
    ({ def, text }) =>
      (!scopes || scopes.includes(def.scope)) && words.every((word) => text.includes(word))
  ).map(({ def }) => def)
}
