// Key-combo helpers shared by the Kbd component and the shortcut system.
// A combo is "+"-joined lowercase parts, e.g. "mod+shift+enter", "g", "?".

export const IS_MAC =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)

const LABELS: Record<string, { mac: string; other: string }> = {
  mod: { mac: "⌘", other: "Ctrl" },
  ctrl: { mac: "⌃", other: "Ctrl" },
  shift: { mac: "⇧", other: "Shift" },
  alt: { mac: "⌥", other: "Alt" },
  enter: { mac: "↵", other: "Enter" },
  escape: { mac: "Esc", other: "Esc" },
  space: { mac: "Space", other: "Space" },
  backspace: { mac: "⌫", other: "Backspace" },
  delete: { mac: "Del", other: "Del" },
  arrowleft: { mac: "←", other: "←" },
  arrowright: { mac: "→", other: "→" },
  arrowup: { mac: "↑", other: "↑" },
  arrowdown: { mac: "↓", other: "↓" },
}

export function splitCombo(combo: string): string[] {
  // "+" alone (or as the last key) is a real key, not a separator.
  if (combo === "+") return ["+"]
  const parts = combo.split("+").filter(Boolean)
  return combo.endsWith("++") ? [...parts, "+"] : parts
}

export function formatKeyPart(part: string): string {
  const label = LABELS[part]
  if (label) return IS_MAC ? label.mac : label.other
  return part.length === 1 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)
}
