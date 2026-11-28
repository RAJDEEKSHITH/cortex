import type { KeyboardEvent, ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InlineEditorProps {
  onSave: () => void
  onCancel: () => void
  pending: boolean
  children: ReactNode
}

/** Editor body with Save / Cancel; Escape cancels unless a popup inside already handled it. */
export function InlineEditor({ onSave, onCancel, pending, children }: InlineEditorProps) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || event.defaultPrevented) return
    event.stopPropagation()
    onCancel()
  }

  return (
    <div className="space-y-2 motion-safe:animate-in motion-safe:fade-in-0" onKeyDown={onKeyDown}>
      {children}
      <div className="flex justify-end gap-1.5">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onSave} disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Save
        </Button>
      </div>
    </div>
  )
}
