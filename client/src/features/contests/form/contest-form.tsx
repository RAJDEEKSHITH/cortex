import { useState, type ChangeEvent } from "react"
import { Loader2 } from "lucide-react"
import { todayLocal, type Contest, type ContestDetail } from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { RatingDelta } from "@/components/common/rating-delta"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { PlatformSelect } from "@/features/problems/platform-select"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { useCreateContest, useUpdateContest } from "../hooks/use-contest-mutations"
import {
  contestFormFrom,
  parseContestForm,
  previewDelta,
  type ContestField,
  type ContestFieldErrors,
  type ContestForm as FormState,
} from "./contest-form-state"

interface ContestFormProps {
  /** Edit this contest; omitted = create a new one. */
  contest?: Contest
  onSaved: (contest: ContestDetail) => void
}

/** Fields of the New / Edit contest dialog. Reflection notes are edited on the contest page. */
export function ContestForm({ contest, onSaved }: ContestFormProps) {
  const [form, setForm] = useState<FormState>(() => contestFormFrom(contest))
  const [errors, setErrors] = useState<ContestFieldErrors>({})
  const create = useCreateContest()
  const update = useUpdateContest()
  const pending = create.isPending || update.isPending

  function set<K extends ContestField>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  function submit() {
    if (pending) return
    const result = parseContestForm(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    if (contest) {
      update.mutate({ id: contest.id, patch: result.data }, { onSuccess: onSaved })
    } else {
      create.mutate(result.data, { onSuccess: onSaved })
    }
  }

  useShortcut("dialog.submit", submit)

  const numberInput = (key: "rank" | "ratingBefore" | "ratingAfter" | "problemsTotal") => ({
    id: `cf-${key}`,
    inputMode: "numeric" as const,
    value: form[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(key, e.target.value),
    "aria-invalid": errors[key] !== undefined || undefined,
    className: "tabular-nums",
  })

  const delta = previewDelta(form)

  return (
    <>
      <div className="grid gap-3">
        <FormField label="Name" htmlFor="cf-name" error={errors.name}>
          <Input
            id="cf-name"
            autoFocus
            placeholder="Codeforces Round 1000 (Div. 2)"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={errors.name !== undefined || undefined}
          />
        </FormField>
        <div className="grid grid-cols-[1fr_10rem] gap-3">
          <FormField label="Platform" htmlFor="cf-platform">
            <PlatformSelect
              id="cf-platform"
              value={form.platform}
              onChange={(platform) => set("platform", platform)}
            />
          </FormField>
          <FormField label="Date" htmlFor="cf-date" error={errors.date}>
            <Input
              id="cf-date"
              type="date"
              max={todayLocal()}
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              aria-invalid={errors.date !== undefined || undefined}
            />
          </FormField>
        </div>
        <FormField label="Link" htmlFor="cf-url" error={errors.url}>
          <Input
            id="cf-url"
            type="url"
            placeholder="https://codeforces.com/contest/…"
            value={form.url}
            onChange={(e) => set("url", e.target.value)}
          />
        </FormField>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-1">
          <span>
            <span className="block text-[13px] font-medium">Rated</span>
            <span className="block text-xs text-muted-foreground">
              Rated contests with a rating after appear on the rating chart.
            </span>
          </span>
          <Switch checked={form.isRated} onCheckedChange={(checked) => set("isRated", checked)} />
        </label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <FormField label="Rank" htmlFor="cf-rank" error={errors.rank}>
            <Input placeholder="1234" {...numberInput("rank")} />
          </FormField>
          <FormField label="Problems" htmlFor="cf-problemsTotal" error={errors.problemsTotal}>
            <Input placeholder="6" {...numberInput("problemsTotal")} />
          </FormField>
          {form.isRated && (
            <>
              <FormField
                label="Rating before"
                htmlFor="cf-ratingBefore"
                error={errors.ratingBefore}
              >
                <Input placeholder="1452" {...numberInput("ratingBefore")} />
              </FormField>
              <FormField label="Rating after" htmlFor="cf-ratingAfter" error={errors.ratingAfter}>
                <div className="relative">
                  <Input placeholder="1531" {...numberInput("ratingAfter")} />
                  {delta !== null && (
                    <RatingDelta
                      delta={delta}
                      className="pointer-events-none absolute inset-y-0 right-2 text-xs"
                    />
                  )}
                </div>
              </FormField>
            </>
          )}
        </div>
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button onClick={submit} disabled={pending} className="gap-2">
          {pending && <Loader2 className="animate-spin" />}
          {contest ? "Save" : "Create contest"}
          <ShortcutKbd id="dialog.submit" tone="inverse" />
        </Button>
      </DialogFooter>
    </>
  )
}
