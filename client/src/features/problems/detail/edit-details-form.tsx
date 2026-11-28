import { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  detectFromUrl,
  PLATFORM_BY_ID,
  problemPatchInputSchema,
  RATING_MAX,
  RATING_MIN,
  type DifficultyLabel,
  type PlatformId,
  type ProblemDetail,
} from "@cortex/shared"
import { FormField } from "@/components/common/form-field"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { ApiError } from "@/lib/api"
import { DifficultyInput } from "../difficulty-input"
import { useUpdateProblem } from "../hooks/use-problem-mutations"
import { PlatformSelect } from "../platform-select"

type Field = "title" | "url" | "externalId" | "rating"
type Errors = Partial<Record<Field, string>>

const FRIENDLY: Partial<Record<Field, string>> = {
  rating: `Rating is a whole number from ${RATING_MIN} to ${RATING_MAX}`,
}

function isField(key: PropertyKey | undefined): key is Field {
  return key === "title" || key === "url" || key === "externalId" || key === "rating"
}

interface EditDetailsFormProps {
  problem: ProblemDetail
  onDone: () => void
}

export function EditDetailsForm({ problem, onDone }: EditDetailsFormProps) {
  const [title, setTitle] = useState(problem.title)
  const [url, setUrl] = useState(problem.url ?? "")
  const [platform, setPlatform] = useState<PlatformId>(problem.platform)
  const [externalId, setExternalId] = useState(problem.externalId ?? "")
  const [label, setLabel] = useState<DifficultyLabel | null>(problem.difficultyLabel)
  const [rating, setRating] = useState(problem.rating === null ? "" : String(problem.rating))
  const [errors, setErrors] = useState<Errors>({})
  const update = useUpdateProblem({ toastErrors: false })

  // A pasted link fills platform / external id when they still say nothing more specific.
  function onUrlBlur() {
    const found = detectFromUrl(url.trim())
    if (found.platformId !== "other" && platform === "other") setPlatform(found.platformId)
    if (found.externalId && externalId.trim() === "") setExternalId(found.externalId)
  }

  function submit() {
    if (update.isPending) return
    const byRating = PLATFORM_BY_ID[platform].difficultyKind === "rating"
    const parsed = problemPatchInputSchema.safeParse({
      title,
      url,
      platform,
      externalId,
      difficultyLabel: byRating ? null : label,
      rating: byRating ? (rating.trim() === "" ? null : Number(rating)) : null,
    })
    if (!parsed.success) {
      const next: Errors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        const field = isField(key) ? key : "title"
        next[field] ??= FRIENDLY[field] ?? issue.message
      }
      setErrors(next)
      return
    }
    setErrors({})
    update.mutate(
      { id: problem.id, patch: parsed.data },
      {
        onSuccess: () => {
          toast.success("Details saved")
          onDone()
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === "DUPLICATE_URL") {
            setErrors({ url: "Another problem already uses this link" })
          } else {
            toast.error("Couldn't save details", { description: error.message })
          }
        },
      }
    )
  }

  useShortcut("dialog.submit", submit)

  return (
    <>
      <div className="grid gap-3">
        <FormField label="Title" htmlFor="ed-title" error={errors.title}>
          <Input
            id="ed-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={errors.title ? true : undefined}
          />
        </FormField>
        <FormField label="Link" htmlFor="ed-url" error={errors.url}>
          <Input
            id="ed-url"
            type="url"
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={onUrlBlur}
            aria-invalid={errors.url ? true : undefined}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Platform" htmlFor="ed-platform">
            <PlatformSelect id="ed-platform" value={platform} onChange={setPlatform} />
          </FormField>
          <FormField label="External ID" htmlFor="ed-external" error={errors.externalId}>
            <Input
              id="ed-external"
              value={externalId}
              placeholder="e.g. 1352C"
              onChange={(e) => setExternalId(e.target.value)}
              className="font-mono"
            />
          </FormField>
        </div>
        <FormField label="Difficulty" htmlFor="ed-difficulty" error={errors.rating}>
          <DifficultyInput
            id="ed-difficulty"
            platform={platform}
            label={label}
            onLabelChange={setLabel}
            rating={rating}
            onRatingChange={setRating}
            invalid={errors.rating !== undefined}
          />
        </FormField>
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button onClick={submit} disabled={update.isPending} className="gap-2">
          {update.isPending && <Loader2 className="animate-spin" />}
          Save
          <ShortcutKbd id="dialog.submit" tone="inverse" />
        </Button>
      </DialogFooter>
    </>
  )
}
