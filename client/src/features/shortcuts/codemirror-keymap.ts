import { Prec, type Extension } from "@codemirror/state"
import { keymap, type EditorView } from "@codemirror/view"
import { getShortcut, type ShortcutId } from "./registry"

/** "mod+shift+c" → "Mod-Shift-c" (CodeMirror key names). */
function toCodeMirrorKey(combo: string): string {
  const names: Record<string, string> = { mod: "Mod", shift: "Shift", alt: "Alt", ctrl: "Ctrl" }
  return combo
    .split("+")
    .map((part) => names[part] ?? part)
    .join("-")
}

/**
 * Binds registry shortcuts inside a CodeMirror editor, ahead of CodeMirror's own keymap
 * (its `Mod-/` would otherwise toggle a comment and the global provider never sees the key).
 * Keys still come from the registry, so hints and bindings can't drift.
 */
export function registryKeymap(
  commands: Partial<Record<ShortcutId, (view: EditorView) => void>>
): Extension {
  const bindings = (Object.keys(commands) as ShortcutId[]).flatMap((id) => {
    const command = commands[id]
    if (!command) return []
    return getShortcut(id).keys.map((combo) => ({
      key: toCodeMirrorKey(combo),
      run: (view: EditorView) => {
        command(view)
        return true
      },
    }))
  })
  return Prec.highest(keymap.of(bindings))
}
