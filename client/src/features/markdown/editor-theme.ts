import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import type { Extension } from "@codemirror/state"
import { EditorView } from "@codemirror/view"
import { tags as t } from "@lezer/highlight"

// Every color is a theme token (index.css), so the editor follows light/dark with no JS.
const theme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "var(--foreground)",
    fontSize: "13.5px",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.65",
  },
  ".cm-content": {
    caretColor: "var(--primary)",
    padding: "14px 0",
  },
  ".cm-line": { padding: "0 16px" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--primary)", borderLeftWidth: "2px" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
    { backgroundColor: "color-mix(in oklab, var(--primary) 22%, transparent)" },
  ".cm-selectionMatch": { backgroundColor: "color-mix(in oklab, var(--primary) 12%, transparent)" },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "color-mix(in oklab, var(--primary) 18%, transparent)",
    outline: "none",
  },
  ".cm-placeholder": { color: "var(--muted-foreground)" },
  ".cm-gutters": { display: "none" },
  ".cm-panels": { backgroundColor: "var(--popover)", color: "var(--popover-foreground)" },
  ".cm-searchMatch": { backgroundColor: "color-mix(in oklab, var(--medium) 25%, transparent)" },
})

const highlight = HighlightStyle.define([
  // Markdown structure
  { tag: t.heading, fontWeight: "600", color: "var(--foreground)" },
  { tag: t.heading1, fontSize: "1.15em" },
  { tag: t.strong, fontWeight: "600" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: t.link, color: "var(--primary)" },
  { tag: t.url, color: "var(--muted-foreground)", textDecoration: "underline" },
  { tag: [t.processingInstruction, t.contentSeparator], color: "var(--muted-foreground)" },
  { tag: t.quote, color: "var(--muted-foreground)", fontStyle: "italic" },
  { tag: t.monospace, color: "var(--highlight)" },
  // Fenced code (nested languages)
  { tag: [t.keyword, t.modifier, t.controlKeyword], color: "var(--primary)" },
  { tag: [t.typeName, t.className, t.namespace], color: "var(--chart-2)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--chart-2)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--easy)" },
  { tag: [t.number, t.bool, t.atom], color: "var(--medium)" },
  {
    tag: [t.comment, t.lineComment, t.blockComment],
    color: "var(--muted-foreground)",
    fontStyle: "italic",
  },
  { tag: [t.meta, t.macroName], color: "var(--hard)" },
  { tag: t.invalid, color: "var(--destructive)" },
])

export const editorTheme: Extension = [theme, syntaxHighlighting(highlight)]
