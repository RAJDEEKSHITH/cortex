export const NOTES_MODES = ["edit", "split", "preview"] as const
export type NotesMode = (typeof NOTES_MODES)[number]

/** Empty notes open in the editor; written notes open as the rendered page. */
export function initialNotesMode(notes: string): NotesMode {
  return notes.trim() === "" ? "edit" : "preview"
}
