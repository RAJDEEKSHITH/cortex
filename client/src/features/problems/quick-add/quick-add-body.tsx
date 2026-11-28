import { Loader2 } from "lucide-react"
import type { ProblemDetail } from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { DifficultyInput } from "../difficulty-input"
import { PatternPicker } from "../pattern-picker"
import { PlatformSelect } from "../platform-select"
import { TagInput } from "../tag-input"
import { AttemptFields } from "./attempt-fields"
import { LinkField } from "./link-field"
import type { QuickAddPrefill } from "./quick-add-context"
import { SourceFields } from "./source-fields"
import { useQuickAddForm } from "./use-quick-add-form"

interface QuickAddBodyProps {
  prefill: QuickAddPrefill
  onSaved: (problem: ProblemDetail, again: boolean) => void
  onClose: () => void
}

/** The §9.4 form. Mounted only while the dialog is open, so every open starts fresh. */
export function QuickAddBody({ prefill, onSaved, onClose }: QuickAddBodyProps) {
  const { form, update, detect, errors, checkedUrl, duplicateId, submit, isSaving } =
    useQuickAddForm(onSaved, prefill)

  useShortcut("dialog.submit", () => submit(false))
  useShortcut("dialog.submit-another", () => submit(true))

  return (
    <>
      <div className="-mx-4 grid max-h-[min(70vh,760px)] gap-4 overflow-y-auto px-4 pt-1 pb-4">
        <LinkField
          value={form.url}
          onChange={(url) => update("url", url)}
          onDetect={detect}
          checkedUrl={checkedUrl}
          duplicateId={duplicateId}
          onOpenExisting={onClose}
          error={errors.url}
        />

        <div className="grid gap-3 sm:grid-cols-[11rem_1fr]">
          <FormField label="Platform" htmlFor="qa-platform" error={errors.platform}>
            <PlatformSelect
              id="qa-platform"
              value={form.platform}
              onChange={(platform) => update("platform", platform)}
            />
          </FormField>
          <FormField label="Title" htmlFor="qa-title" error={errors.title}>
            <Input
              id="qa-title"
              placeholder="Two Sum"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              aria-invalid={errors.title !== undefined || undefined}
            />
          </FormField>
        </div>

        <FormField
          label="Difficulty"
          htmlFor="qa-difficulty"
          error={errors.rating ?? errors.difficultyLabel}
        >
          <DifficultyInput
            id="qa-difficulty"
            platform={form.platform}
            label={form.difficultyLabel}
            onLabelChange={(label) => update("difficultyLabel", label)}
            rating={form.rating}
            onRatingChange={(rating) => update("rating", rating)}
            invalid={errors.rating !== undefined}
          />
        </FormField>

        <FormField label="Patterns" htmlFor="qa-patterns" error={errors.patterns}>
          <PatternPicker
            id="qa-patterns"
            value={form.patterns}
            onChange={(patterns) => update("patterns", patterns)}
          />
        </FormField>

        <FormField label="Tags" htmlFor="qa-tags" error={errors.tags}>
          <TagInput id="qa-tags" value={form.tags} onChange={(tags) => update("tags", tags)} />
        </FormField>

        <SourceFields form={form} update={update} errors={errors} />
        <AttemptFields form={form} update={update} errors={errors} />

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1">
          <span>
            <span className="block text-[13px] font-medium">Add to revision</span>
            <span className="block text-xs text-muted-foreground">
              Puts it in the To Revise column of the board.
            </span>
          </span>
          <Switch
            checked={form.addToRevision}
            onCheckedChange={(checked) => update("addToRevision", checked)}
          />
        </label>
      </div>

      <DialogFooter className="items-center sm:justify-between">
        <p className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          <ShortcutKbd id="dialog.submit-another" /> save & add another
        </p>
        <div className="flex gap-2">
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button onClick={() => submit(false)} disabled={isSaving} className="gap-2">
            {isSaving && <Loader2 className="animate-spin" />}
            Save
            <ShortcutKbd id="dialog.submit" tone="inverse" />
          </Button>
        </div>
      </DialogFooter>
    </>
  )
}
