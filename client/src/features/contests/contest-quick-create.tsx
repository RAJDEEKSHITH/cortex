import { useState, type KeyboardEvent } from "react"
import { contestCreateInputSchema, todayLocal, type PlatformId } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCreateContest } from "./hooks/use-contest-mutations"

interface ContestQuickCreateProps {
  platform: PlatformId
  onCreated: (contestId: number) => void
  onCancel: () => void
}

/** Inline "New contest" row inside quick add: name + date; the rest is edited on /contests. */
export function ContestQuickCreate({ platform, onCreated, onCancel }: ContestQuickCreateProps) {
  const [name, setName] = useState("")
  const [date, setDate] = useState(todayLocal)
  const [error, setError] = useState<string | null>(null)
  const create = useCreateContest()

  function submit() {
    const parsed = contestCreateInputSchema.safeParse({ platform, name, date })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the contest fields")
      return
    }
    setError(null)
    create.mutate(parsed.data, { onSuccess: (contest) => onCreated(contest.id) })
  }

  // Enter would otherwise submit the whole quick-add form.
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    submit()
  }

  return (
    <div className="space-y-1.5 rounded-lg bg-muted/60 p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          autoFocus
          aria-label="Contest name"
          placeholder="Codeforces Round 1000 (Div. 2)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={error !== null || undefined}
          className="min-w-48 flex-1 bg-background"
        />
        <Input
          type="date"
          aria-label="Contest date"
          value={date}
          max={todayLocal()}
          onChange={(e) => setDate(e.target.value)}
          onKeyDown={onKeyDown}
          className="w-36 bg-background"
        />
        <Button type="button" size="sm" onClick={submit} disabled={create.isPending}>
          Create
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
