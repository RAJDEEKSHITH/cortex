import { useLayoutEffect, useRef, type RefObject } from "react"
import { markdown, markdownLanguage } from "@codemirror/lang-markdown"
import { languages } from "@codemirror/language-data"
import { EditorView } from "@codemirror/view"
import CodeMirror from "@uiw/react-codemirror"
import { registryKeymap } from "@/features/shortcuts/codemirror-keymap"
import { cn } from "@/lib/utils"
import { insertCppBlock } from "./editor-commands"
import { editorTheme } from "./editor-theme"
import { EditorToolbar } from "./editor-toolbar"

type EditorShortcut = "editor.save" | "editor.toggle-preview"

const BASIC_SETUP = {
  lineNumbers: false,
  foldGutter: false,
  highlightActiveLine: false,
  highlightActiveLineGutter: false,
  autocompletion: false,
} as const

type EditorShortcuts = Partial<Record<EditorShortcut, () => void>>

const handlersByView = new WeakMap<EditorView, EditorShortcuts>()

const EXTENSIONS = [
  markdown({ base: markdownLanguage, codeLanguages: languages }),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({ "aria-label": "Markdown editor" }),
  editorTheme,
  registryKeymap({
    "editor.save": (view) => handlersByView.get(view)?.["editor.save"]?.(),
    "editor.toggle-preview": (view) => handlersByView.get(view)?.["editor.toggle-preview"]?.(),
    "editor.insert-cpp": insertCppBlock,
  }),
]

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoFocus?: boolean
  /** Handled while the editor has focus (`editor.insert-cpp` is built in). */
  shortcuts?: EditorShortcuts
  /** Receives the CodeMirror view (toolbar commands from outside, focusing). */
  viewRef?: RefObject<EditorView | null>
  className?: string
}

/** CodeMirror 6 markdown editor with nested code highlighting and a formatting toolbar (§9.7). */
export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  autoFocus,
  shortcuts,
  viewRef,
  className,
}: MarkdownEditorProps) {
  const localView = useRef<EditorView | null>(null)

  // The keymap is static; it finds this editor's current handlers through the view.
  useLayoutEffect(() => {
    if (localView.current) handlersByView.set(localView.current, shortcuts ?? {})
  })
  useLayoutEffect(
    () => () => {
      if (viewRef) viewRef.current = null
    },
    [viewRef]
  )

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-card transition-colors focus-within:border-ring/60",
        className
      )}
    >
      <EditorToolbar getView={() => localView.current} />
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={EXTENSIONS}
        theme="none"
        basicSetup={BASIC_SETUP}
        placeholder={placeholder}
        autoFocus={autoFocus}
        minHeight="320px"
        onCreateEditor={(view) => {
          localView.current = view
          handlersByView.set(view, shortcuts ?? {})
          if (viewRef) viewRef.current = view
        }}
      />
    </div>
  )
}
