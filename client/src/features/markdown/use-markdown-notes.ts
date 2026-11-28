import { useRef, useState, type RefObject } from "react"
import type { EditorView } from "@codemirror/view"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { insertCppBlock } from "./editor-commands"
import { initialNotesMode, type NotesMode } from "./notes-mode"
import { useMarkdownAutosave } from "./use-markdown-autosave"

/** Focuses the editor once it exists (it mounts after the mode/tab switch commits). */
function focusWhenReady(ref: RefObject<EditorView | null>, frames = 10) {
  requestAnimationFrame(() => {
    if (ref.current) ref.current.focus()
    else if (frames > 0) focusWhenReady(ref, frames - 1)
  })
}

/**
 * Page-level notes state: autosaved draft, Edit/Split/Preview mode, the editor view, and the
 * editor shortcuts while focus is elsewhere on the page (inside the editor CodeMirror handles them).
 */
export function useMarkdownNotes(save: (value: string) => Promise<unknown>, initialNotes: string) {
  const notes = useMarkdownAutosave(save, initialNotes)
  const [mode, setMode] = useState<NotesMode>(() => initialNotesMode(initialNotes))
  const viewRef = useRef<EditorView | null>(null)

  useShortcut("editor.save", () => void notes.flush())
  useShortcut("editor.toggle-preview", () => setMode((m) => (m === "preview" ? "edit" : "preview")))
  useShortcut("editor.insert-cpp", () => {
    if (viewRef.current) insertCppBlock(viewRef.current)
  })

  /** Shows the editor (keeping Split if chosen) and puts the cursor in it. */
  function startEditing() {
    setMode((m) => (m === "preview" ? "edit" : m))
    focusWhenReady(viewRef)
  }

  return { notes, mode, setMode, viewRef, startEditing }
}

export type MarkdownNotesController = ReturnType<typeof useMarkdownNotes>
