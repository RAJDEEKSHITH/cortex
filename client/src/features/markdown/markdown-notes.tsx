import type { ReactNode } from "react"
import { FileText } from "lucide-react"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { cn } from "@/lib/utils"
import { MarkdownEditor } from "./markdown-editor"
import { MarkdownViewer } from "./markdown-viewer"
import type { NotesMode } from "./notes-mode"
import { SaveStatusText } from "./save-status"
import type { MarkdownNotesController } from "./use-markdown-notes"

const MODE_OPTIONS: SegmentOption<NotesMode>[] = [
  { value: "edit", label: "Edit" },
  { value: "split", label: "Split" },
  { value: "preview", label: "Preview" },
]

interface MarkdownNotesProps {
  controller: MarkdownNotesController
  placeholder: string
  /** Shown in Preview while the notes are empty. */
  emptyHint: ReactNode
  /** Rendered before the mode switch (e.g. a section title). */
  leading?: ReactNode
}

/** Autosaved markdown notes with Edit / Split / Preview (problem notes, contest reflection). */
export function MarkdownNotes({ controller, placeholder, emptyHint, leading }: MarkdownNotesProps) {
  const { notes, mode, setMode, viewRef } = controller
  const togglePreview = () => setMode(mode === "preview" ? "edit" : "preview")
  const editor = (
    <MarkdownEditor
      value={notes.draft}
      onChange={notes.onChange}
      placeholder={placeholder}
      viewRef={viewRef}
      shortcuts={{
        "editor.save": () => void notes.flush(),
        "editor.toggle-preview": togglePreview,
      }}
    />
  )
  const preview =
    notes.draft.trim() === "" ? (
      <div className="grid min-h-40 place-items-center rounded-xl border border-dashed p-6 text-center text-muted-foreground">
        <div className="space-y-2">
          <FileText className="mx-auto size-5" />
          <p>{emptyHint}</p>
        </div>
      </div>
    ) : (
      <div className="rounded-xl border bg-card px-5 py-4">
        <MarkdownViewer source={notes.draft} />
      </div>
    )

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {leading}
          <SegmentedControl
            aria-label="Notes view"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(next) => next && setMode(next)}
          />
          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
            <ShortcutKbd id="editor.toggle-preview" /> toggles
          </span>
        </div>
        <span className="flex items-center gap-2">
          <SaveStatusText status={notes.status} onRetry={() => void notes.flush()} />
          <ShortcutKbd id="editor.save" />
        </span>
      </div>
      <div className={cn(mode === "split" && "grid items-start gap-4 xl:grid-cols-2")}>
        {mode !== "preview" && editor}
        {mode !== "edit" && preview}
      </div>
    </div>
  )
}
