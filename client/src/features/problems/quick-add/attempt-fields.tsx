import { OUTCOME_LABELS, OUTCOMES, todayLocal, type Outcome } from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { MistakePicker } from "@/features/attempts/mistake-picker"
import type { FieldErrors, QuickAddForm } from "./form"
import type { UpdateField } from "./use-quick-add-form"

const SHORT_LABELS: Record<Outcome, string> = {
  solved_alone: "Alone",
  needed_hint: "Hint",
  read_editorial: "Editorial",
  failed: "Failed",
}

const OUTCOME_TONE: Record<Outcome, string> = {
  solved_alone: "aria-pressed:text-easy",
  needed_hint: "aria-pressed:text-medium",
  read_editorial: "aria-pressed:text-highlight",
  failed: "aria-pressed:text-hard",
}

const OUTCOME_OPTIONS: SegmentOption<Outcome>[] = OUTCOMES.map((o) => ({
  value: o,
  label: <span title={OUTCOME_LABELS[o]}>{SHORT_LABELS[o]}</span>,
  pressedClassName: OUTCOME_TONE[o],
}))

interface AttemptFieldsProps {
  form: QuickAddForm
  update: UpdateField
  errors: FieldErrors
}

/** The "I solved it" section — becomes the problem's first `solve` attempt. */
export function AttemptFields({ form, update, errors }: AttemptFieldsProps) {
  return (
    <section className="rounded-xl bg-muted/50 p-3 ring-1 ring-border/60">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-semibold">
          {form.attempted ? "I solved it" : "Not attempted yet"}
        </h3>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          Just save to list
          <Switch
            size="sm"
            checked={!form.attempted}
            onCheckedChange={(checked) => update("attempted", !checked)}
          />
        </label>
      </div>

      {form.attempted && (
        <div className="mt-3 grid gap-3 motion-safe:animate-in motion-safe:fade-in-0">
          <FormField label="How did it go?" htmlFor="qa-outcome" error={errors.outcome}>
            <SegmentedControl
              id="qa-outcome"
              aria-label="Outcome"
              options={OUTCOME_OPTIONS}
              value={form.outcome}
              onChange={(outcome) => update("outcome", outcome)}
              numberKeys
              className="bg-background dark:bg-muted"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Date" htmlFor="qa-date" error={errors.date}>
              <Input
                id="qa-date"
                type="date"
                value={form.date}
                max={todayLocal()}
                onChange={(e) => update("date", e.target.value)}
                aria-invalid={errors.date !== undefined || undefined}
                className="bg-background"
              />
            </FormField>
            <FormField label="Time taken (min)" htmlFor="qa-time" error={errors.timeTakenMin}>
              <Input
                id="qa-time"
                type="number"
                inputMode="numeric"
                min={1}
                max={1440}
                placeholder="25"
                value={form.timeTakenMin}
                onChange={(e) => update("timeTakenMin", e.target.value)}
                aria-invalid={errors.timeTakenMin !== undefined || undefined}
                className="bg-background tabular-nums"
              />
            </FormField>
          </div>
          <FormField label="Mistakes" htmlFor="qa-mistakes" error={errors.mistakes}>
            <MistakePicker
              id="qa-mistakes"
              value={form.mistakes}
              onChange={(mistakes) => update("mistakes", mistakes)}
            />
          </FormField>
          <FormField label="Quick note" htmlFor="qa-note" error={errors.note}>
            <Textarea
              id="qa-note"
              rows={2}
              placeholder="What clicked, what to remember…"
              value={form.note}
              onChange={(e) => update("note", e.target.value)}
              className="min-h-14 resize-none bg-background"
            />
          </FormField>
        </div>
      )}
    </section>
  )
}
