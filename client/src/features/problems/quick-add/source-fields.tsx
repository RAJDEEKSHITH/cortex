import { useState } from "react"
import { Plus } from "lucide-react"
import {
  CONTEST_RESULT_LABELS,
  CONTEST_RESULTS,
  SOURCE_LABELS,
  SOURCES,
  type ContestResult,
  type Source,
} from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Button } from "@/components/ui/button"
import { ContestQuickCreate } from "@/features/contests/contest-quick-create"
import { ContestSelect } from "@/features/contests/contest-select"
import type { FieldErrors, QuickAddForm } from "./form"
import type { UpdateField } from "./use-quick-add-form"

const SOURCE_OPTIONS: SegmentOption<Source>[] = SOURCES.map((s) => ({
  value: s,
  label: SOURCE_LABELS[s],
}))

const RESULT_OPTIONS: SegmentOption<ContestResult>[] = CONTEST_RESULTS.map((r) => ({
  value: r,
  label: CONTEST_RESULT_LABELS[r],
}))

interface SourceFieldsProps {
  form: QuickAddForm
  update: UpdateField
  errors: FieldErrors
}

export function SourceFields({ form, update, errors }: SourceFieldsProps) {
  const [creating, setCreating] = useState(false)

  return (
    <div className="space-y-3">
      <FormField label="Source" htmlFor="qa-source" error={errors.source}>
        <SegmentedControl
          id="qa-source"
          aria-label="Source"
          options={SOURCE_OPTIONS}
          value={form.source}
          onChange={(source) => source && update("source", source)}
        />
      </FormField>

      {form.source === "contest" && (
        <div className="grid gap-3 rounded-lg border border-dashed p-3 motion-safe:animate-in motion-safe:fade-in-0">
          <FormField
            label="Contest"
            htmlFor="qa-contest"
            error={errors.contestId}
            aside={
              !creating && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="text-muted-foreground"
                  onClick={() => setCreating(true)}
                >
                  <Plus /> New contest
                </Button>
              )
            }
          >
            {creating ? (
              <ContestQuickCreate
                platform={form.platform}
                onCancel={() => setCreating(false)}
                onCreated={(id) => {
                  update("contestId", id)
                  setCreating(false)
                }}
              />
            ) : (
              <ContestSelect
                id="qa-contest"
                value={form.contestId}
                onChange={(id) => update("contestId", id)}
              />
            )}
          </FormField>
          <FormField label="Result" htmlFor="qa-contest-result" error={errors.contestResult}>
            <SegmentedControl
              id="qa-contest-result"
              aria-label="Contest result"
              options={RESULT_OPTIONS}
              value={form.contestResult}
              onChange={(result) => result && update("contestResult", result)}
            />
          </FormField>
        </div>
      )}
    </div>
  )
}
