import type { KeyboardEvent } from "react"
import type { BaseUIEvent } from "@base-ui/react/types"

type InputKeyEvent = BaseUIEvent<KeyboardEvent<HTMLInputElement>>

/**
 * Base UI clears a combobox's whole selection when Escape is pressed while its popup is closed.
 * In our forms Escape means "close the dialog", so skip that and let the event bubble.
 */
export function escapeKeepsSelection(open: boolean) {
  return (event: InputKeyEvent) => {
    if (event.key === "Escape" && !open) event.preventBaseUIHandler()
  }
}
