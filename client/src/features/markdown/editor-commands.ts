import { EditorSelection } from "@codemirror/state"
import type { EditorView } from "@codemirror/view"

/** Wraps each selection in `before`/`after`; an empty selection gets `placeholder`, selected. */
export function wrapSelection(
  view: EditorView,
  before: string,
  after: string,
  placeholder: string
) {
  view.dispatch(
    view.state.changeByRange((range) => {
      const text = view.state.sliceDoc(range.from, range.to) || placeholder
      const insert = `${before}${text}${after}`
      const from = range.from + before.length
      return {
        changes: { from: range.from, to: range.to, insert },
        range: EditorSelection.range(from, from + text.length),
      }
    })
  )
  view.focus()
}

/** Toggles a line prefix ("- ", "- [ ] ") on every line touched by the selection. */
export function toggleLinePrefix(view: EditorView, prefix: string) {
  const { state } = view
  const lines = new Map<number, { from: number; text: string }>()
  for (const range of state.selection.ranges) {
    for (let pos = range.from; pos <= range.to;) {
      const line = state.doc.lineAt(pos)
      lines.set(line.number, { from: line.from, text: line.text })
      pos = line.to + 1
    }
  }
  const all = [...lines.values()]
  const remove = all.every((l) => l.text.startsWith(prefix))
  view.dispatch({
    changes: all.map((l) =>
      remove
        ? { from: l.from, to: l.from + prefix.length, insert: "" }
        : { from: l.from, insert: prefix }
    ),
  })
  view.focus()
}

/**
 * Inserts a fenced block on its own lines around the selection (or an empty one) and puts the
 * cursor inside it — the explicit way to wrap pasted code (no magic on paste, §9.7).
 */
export function insertFence(view: EditorView, fence: string, lang: string) {
  const { state } = view
  const range = state.selection.main
  const body = state.sliceDoc(range.from, range.to)
  const line = state.doc.lineAt(range.from)
  const needsLeadingBreak = range.from > line.from
  const open = `${needsLeadingBreak ? "\n" : ""}${fence}${lang}\n`
  const insert = `${open}${body}\n${fence}\n`
  const cursor = range.from + open.length + body.length
  view.dispatch({
    changes: { from: range.from, to: range.to, insert },
    selection: body ? EditorSelection.range(range.from + open.length, cursor) : { anchor: cursor },
    scrollIntoView: true,
  })
  view.focus()
}

export const insertCppBlock = (view: EditorView) => insertFence(view, "```", "cpp")
export const insertMathBlock = (view: EditorView) => insertFence(view, "$$", "")
export const insertLink = (view: EditorView) => wrapSelection(view, "[", "](https://)", "text")
