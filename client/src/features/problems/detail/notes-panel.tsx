import type { RefObject } from "react"
import type { EditorView } from "@codemirror/view"
import { FileText } from "lucide-react"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { MarkdownEditor } from "@/features/markdown/markdown-editor"
import { MarkdownViewer } from "@/features/markdown/markdown-viewer"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { cn } from "@/lib/utils"
import type { NotesMode } from "./notes-mode"
import { SaveStatusText } from "./save-status"
import type { NotesAutosave } from "./use-notes-autosave"

const MODE_OPTIONS: SegmentOption<NotesMode>[] = [
  { value: "edit", label: "Edit" },
  { value: "split", label: "Split" },
  { value: "preview", label: "Preview" },
]

const PLACEHOLDER = "Approach, observations, edge cases… Paste code inside a C++ block (toolbar)."

interface NotesPanelProps {
  notes: NotesAutosave
  mode: NotesMode
  onModeChange: (mode: NotesMode) => void
  viewRef: RefObject<EditorView | null>
}

/** Notes tab: Edit / Split / Preview, autosaved (§9.6). */
export function NotesPanel({ notes, mode, onModeChange, viewRef }: NotesPanelProps) {
  const togglePreview = () => onModeChange(mode === "preview" ? "edit" : "preview")
  const editor = (
    <MarkdownEditor
      value={notes.draft}
      onChange={notes.onChange}
      placeholder={PLACEHOLDER}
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
          <p>
            No notes yet — press <ShortcutKbd id="problem.edit-notes" /> to start writing.
          </p>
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
        <div className="flex items-center gap-2">
          <SegmentedControl
            aria-label="Notes view"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(next) => next && onModeChange(next)}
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
