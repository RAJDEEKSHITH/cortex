import type { ReactNode } from "react"
import type { EditorView } from "@codemirror/view"
import {
  Bold,
  Code,
  Italic,
  Link,
  List,
  ListChecks,
  SquareCode,
  Sigma,
  type LucideIcon,
} from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import {
  insertCppBlock,
  insertLink,
  insertMathBlock,
  toggleLinePrefix,
  wrapSelection,
} from "./editor-commands"

interface Tool {
  label: string
  icon: LucideIcon
  run: (view: EditorView) => void
  hint?: ReactNode
}

const TOOLS: (Tool | "sep")[] = [
  { label: "Bold", icon: Bold, run: (v) => wrapSelection(v, "**", "**", "bold") },
  { label: "Italic", icon: Italic, run: (v) => wrapSelection(v, "_", "_", "italic") },
  { label: "Inline code", icon: Code, run: (v) => wrapSelection(v, "`", "`", "code") },
  {
    label: "C++ code block",
    icon: SquareCode,
    run: insertCppBlock,
    hint: <ShortcutKbd id="editor.insert-cpp" />,
  },
  "sep",
  { label: "Link", icon: Link, run: insertLink },
  { label: "List", icon: List, run: (v) => toggleLinePrefix(v, "- ") },
  { label: "Checklist", icon: ListChecks, run: (v) => toggleLinePrefix(v, "- [ ] ") },
  { label: "Math block", icon: Sigma, run: insertMathBlock },
]

interface EditorToolbarProps {
  getView: () => EditorView | null
}

/** Small ghost buttons above the editor; they act on the selection without stealing focus. */
export function EditorToolbar({ getView }: EditorToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex h-10 items-center gap-0.5 border-b px-1.5"
    >
      {TOOLS.map((tool, i) =>
        tool === "sep" ? (
          <span key={`sep-${i}`} aria-hidden className="mx-1 h-4 w-px bg-border" />
        ) : (
          <Tooltip key={tool.label}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label={tool.label}
                  // Keep the editor's selection: act on mousedown focus, not on the button's.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const view = getView()
                    if (view) tool.run(view)
                  }}
                  className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                />
              }
            >
              <tool.icon className="size-4" />
            </TooltipTrigger>
            <TooltipContent>
              {tool.label} {tool.hint}
            </TooltipContent>
          </Tooltip>
        )
      )}
    </div>
  )
}
