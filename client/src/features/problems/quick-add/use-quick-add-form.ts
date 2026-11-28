import { useCallback, useState } from "react"
import { toast } from "sonner"
import {
  detectFromUrl,
  duplicateUrlDetailsSchema,
  ERROR_CODES,
  type ProblemDetail,
} from "@cortex/shared"
import { ApiError, errorMessage } from "@/lib/api"
import { useCreateProblem } from "../hooks/use-problem-mutations"
import {
  initialQuickAdd,
  parseQuickAdd,
  type FieldErrors,
  type QuickAddField,
  type QuickAddForm,
} from "./form"
import type { QuickAddPrefill } from "./quick-add-context"

export type UpdateField = <K extends QuickAddField>(key: K, value: QuickAddForm[K]) => void

// Top-to-bottom order, so a failed save focuses the first broken field.
const FIELD_ELEMENT: Partial<Record<QuickAddField, string>> = {
  url: "qa-url",
  title: "qa-title",
  difficultyLabel: "qa-difficulty",
  rating: "qa-difficulty",
  source: "qa-source",
  outcome: "qa-outcome",
  date: "qa-date",
  timeTakenMin: "qa-time",
}

function focusFirstError(errors: FieldErrors) {
  for (const [field, id] of Object.entries(FIELD_ELEMENT)) {
    if (!errors[field as QuickAddField]) continue
    const el = document.getElementById(id)
    const target = el?.matches("input, textarea, button") ? el : el?.querySelector("button, input")
    if (target instanceof HTMLElement) target.focus()
    return
  }
}

export function useQuickAddForm(
  onSaved: (problem: ProblemDetail, again: boolean) => void,
  prefill: QuickAddPrefill = {}
) {
  const [form, setForm] = useState(() => ({ ...initialQuickAdd(), ...prefill }))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [checkedUrl, setCheckedUrl] = useState("")
  const [duplicateId, setDuplicateId] = useState<number | null>(null)
  const create = useCreateProblem({ toastErrors: false })

  const update = useCallback<UpdateField>((key, value) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === "title" ? { titleGuessed: false } : {}) }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
    if (key === "url") setDuplicateId(null)
  }, [])

  /** Link → platform, external id, title guess (never overwrites a title the user typed). */
  const detect = useCallback((url: string) => {
    const trimmed = url.trim()
    setCheckedUrl(trimmed)
    if (!trimmed) return
    const found = detectFromUrl(trimmed)
    setForm((f) => {
      const guess = found.titleGuess && (f.title.trim() === "" || f.titleGuessed)
      return {
        ...f,
        platform: found.platformId === "other" ? f.platform : found.platformId,
        externalId: found.externalId ?? "",
        ...(guess ? { title: found.titleGuess, titleGuessed: true } : {}),
      }
    })
  }, [])

  function submit(again: boolean) {
    if (create.isPending) return
    const result = parseQuickAdd(form)
    if (!result.ok) {
      setErrors(result.errors)
      focusFirstError(result.errors)
      return
    }
    create.mutate(result.data, {
      onSuccess: (problem) => onSaved(problem, again),
      onError: (error) => {
        if (error instanceof ApiError && error.code === ERROR_CODES.duplicateUrl) {
          const details = duplicateUrlDetailsSchema.safeParse(error.details)
          setDuplicateId(details.success ? details.data.id : null)
          setErrors({ url: "This link is already logged" })
          focusFirstError({ url: "x" })
          return
        }
        toast.error("Couldn't save problem", { description: errorMessage(error) })
      },
    })
  }

  return {
    form,
    update,
    detect,
    errors,
    checkedUrl,
    duplicateId,
    submit,
    isSaving: create.isPending,
  }
}
