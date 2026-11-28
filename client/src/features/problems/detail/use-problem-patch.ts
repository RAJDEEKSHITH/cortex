import type { ProblemPatchInput } from "@cortex/shared"
import { useUpdateProblem } from "../hooks/use-problem-mutations"

export type SaveProblem = (patch: ProblemPatchInput, onSaved?: () => void) => void

/** One PATCH helper for every inline edit on the problem page (errors toast globally). */
export function useProblemPatch(id: number) {
  const update = useUpdateProblem()
  const save: SaveProblem = (patch, onSaved) =>
    update.mutate({ id, patch }, { onSuccess: () => onSaved?.() })
  return { save, pending: update.isPending }
}
