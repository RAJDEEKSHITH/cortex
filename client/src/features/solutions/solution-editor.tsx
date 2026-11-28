import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { solutionPatchInputSchema, type Solution } from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MarkdownEditor } from "@/features/markdown/markdown-editor"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { useUpdateSolution } from "./hooks/use-solution-mutations"

interface SolutionEditorProps {
  solution: Solution
  /** New approach: put the cursor in the name field. */
  focusTitle: boolean
  onDone: () => void
  onDirtyChange: (dirty: boolean) => void
}

/** Edit mode: name, Time / Space (mono), and the write-up in the shared markdown editor. */
export function SolutionEditor({
  solution,
  focusTitle,
  onDone,
  onDirtyChange,
}: SolutionEditorProps) {
  const [title, setTitle] = useState(solution.title)
  const [time, setTime] = useState(solution.timeComplexity)
  const [space, setSpace] = useState(solution.spaceComplexity)
  const [body, setBody] = useState(solution.bodyMd)
  const [error, setError] = useState<string | null>(null)
  const update = useUpdateSolution()

  const dirty =
    title !== solution.title ||
    time !== solution.timeComplexity ||
    space !== solution.spaceComplexity ||
    body !== solution.bodyMd

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])

  function save() {
    if (update.isPending) return
    if (!dirty) return onDone()
    const parsed = solutionPatchInputSchema.safeParse({
      title,
      timeComplexity: time,
      spaceComplexity: space,
      bodyMd: body,
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the fields")
      return
    }
    setError(null)
    update.mutate({ id: solution.id, patch: parsed.data }, { onSuccess: onDone })
  }

  // Registered after the notes controller's, so `mod+s` saves this approach while it's open.
  useShortcut("editor.save", save)

  return (
    <div className="space-y-3 rounded-xl border bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]">
        <FormField label="Approach" htmlFor={`sol-title-${solution.id}`} error={error ?? undefined}>
          <Input
            id={`sol-title-${solution.id}`}
            autoFocus={focusTitle}
            onFocus={(e) => focusTitle && e.currentTarget.select()}
            value={title}
            maxLength={120}
            placeholder="e.g. Optimal — two pointers"
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </FormField>
        <FormField label="Time" htmlFor={`sol-time-${solution.id}`}>
          <Input
            id={`sol-time-${solution.id}`}
            value={time}
            maxLength={100}
            placeholder="n log n"
            onChange={(e) => setTime(e.target.value)}
            className="font-mono"
          />
        </FormField>
        <FormField label="Space" htmlFor={`sol-space-${solution.id}`}>
          <Input
            id={`sol-space-${solution.id}`}
            value={space}
            maxLength={100}
            placeholder="1"
            onChange={(e) => setSpace(e.target.value)}
            className="font-mono"
          />
        </FormField>
      </div>
      <MarkdownEditor
        value={body}
        onChange={setBody}
        placeholder="Idea, proof sketch, pitfalls… then the code in a C++ block (toolbar)."
        shortcuts={{ "editor.save": save }}
        className="bg-background"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Type complexities bare — <span className="font-mono">n log n</span> shows as{" "}
          <span className="font-mono">O(n log n)</span>.
        </p>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" onClick={onDone}>
            {dirty ? "Discard" : "Cancel"}
          </Button>
          <Button onClick={save} disabled={update.isPending} className="gap-2">
            {update.isPending && <Loader2 className="animate-spin" />}
            Save
            <ShortcutKbd id="editor.save" tone="inverse" />
          </Button>
        </div>
      </div>
    </div>
  )
}
