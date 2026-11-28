import { Check, CircleAlert, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SaveStatus } from "./use-markdown-autosave"

const TEXT: Record<SaveStatus, string> = {
  saved: "Saved",
  unsaved: "Unsaved",
  saving: "Saving…",
  error: "Not saved",
}

interface SaveStatusTextProps {
  status: SaveStatus
  onRetry: () => void
}

/** "Saving… / Saved" next to the notes editor; an error offers Retry. */
export function SaveStatusText({ status, onRetry }: SaveStatusTextProps) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums",
        status === "error" && "text-destructive"
      )}
    >
      {status === "saving" && <Loader2 className="size-3.5 animate-spin" />}
      {status === "saved" && <Check className="size-3.5 text-easy" />}
      {status === "error" && <CircleAlert className="size-3.5" />}
      {TEXT[status]}
      {status === "error" && (
        <button
          type="button"
          onClick={onRetry}
          className="ml-1 font-medium underline-offset-4 hover:underline"
        >
          Retry
        </button>
      )}
    </span>
  )
}
