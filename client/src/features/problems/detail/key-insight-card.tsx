import { useState, type KeyboardEvent } from "react"
import { Lightbulb, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarkdownViewer } from "@/features/markdown/markdown-viewer"

interface KeyInsightCardProps {
  value: string
  onSave: (value: string) => void
}

const MAX_INSIGHT = 1000

/** The one idea that cracks the problem. Click to edit; Enter saves, Shift+Enter breaks a line. */
export function KeyInsightCard({ value, onSave }: KeyInsightCardProps) {
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    if (draft === null) return
    const next = draft.trim()
    setDraft(null)
    if (next !== value) onSave(next)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      commit()
    } else if (event.key === "Escape") {
      event.stopPropagation()
      setDraft(null)
    }
  }

  return (
    <section
      aria-label="Key insight"
      className="group/insight relative overflow-hidden rounded-xl border bg-card py-3 pr-3 pl-5"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-primary" />
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        <Lightbulb className="size-3.5" /> Key insight
      </div>
      {draft !== null ? (
        <>
          <textarea
            autoFocus
            aria-label="Key insight"
            rows={2}
            maxLength={MAX_INSIGHT}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={onKeyDown}
            placeholder="The one idea that cracks it…"
            className="field-sizing-content block min-h-12 w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Enter to save · Shift+Enter for a new line · Esc to cancel
          </p>
        </>
      ) : value === "" ? (
        <button
          type="button"
          onClick={() => setDraft("")}
          className="text-[15px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Add the one idea that cracks it…
        </button>
      ) : (
        <div className="flex items-start gap-2">
          {/* Clicking the text edits it (links inside still open); the pencil is the keyboard path. */}
          <div
            className="min-w-0 flex-1 cursor-text"
            onClick={(e) => {
              if (!(e.target as HTMLElement).closest("a")) setDraft(value)
            }}
          >
            <MarkdownViewer source={value} className="text-[15px]" />
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Edit key insight"
            onClick={() => setDraft(value)}
            className="text-muted-foreground opacity-0 transition-opacity group-hover/insight:opacity-100 focus-visible:opacity-100"
          >
            <Pencil />
          </Button>
        </div>
      )}
    </section>
  )
}
