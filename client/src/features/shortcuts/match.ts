import { IS_MAC } from "@/lib/keys"

const MODIFIER_KEYS = new Set(["Control", "Shift", "Alt", "Meta", "AltGraph", "CapsLock", "Fn"])
const TEXT_INPUT_EXCLUDED = new Set([
  "checkbox",
  "radio",
  "button",
  "submit",
  "reset",
  "range",
  "color",
  "file",
])

/** Turns a keydown into a registry combo ("mod+shift+c", "?", "space"); null for bare modifiers. */
export function eventToCombo(e: KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null
  const key = e.key === " " ? "space" : e.key.toLowerCase()
  const parts: string[] = []
  if (IS_MAC ? e.metaKey : e.ctrlKey) parts.push("mod")
  if (IS_MAC && e.ctrlKey) parts.push("ctrl")
  if (e.altKey) parts.push("alt")
  // For symbols, Shift is already baked into the character ("?" is shift+/), so drop it.
  const isSymbol = key !== "space" && e.key.length === 1 && !/[a-z0-9]/i.test(e.key)
  if (e.shiftKey && !isSymbol) parts.push("shift")
  parts.push(key)
  return parts.join("+")
}

/** True when keys should go to the focused element: text fields, CodeMirror, open menus/listboxes. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true
  if (target instanceof HTMLInputElement) return !TEXT_INPUT_EXCLUDED.has(target.type)
  return target.closest('.cm-editor, [role="menu"], [role="listbox"], [role="combobox"]') !== null
}

/** Any open Base UI dialog (dialogs, sheets, alert dialogs) puts shortcuts in dialog mode. */
export function isModalOpen(): boolean {
  return (
    document.querySelector('[role="dialog"][data-open], [role="alertdialog"][data-open]') !== null
  )
}
