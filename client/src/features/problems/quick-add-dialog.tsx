import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import type { ProblemDetail } from "@cortex/shared"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { QuickAddBody } from "./quick-add/quick-add-body"
import type { QuickAddPrefill } from "./quick-add/quick-add-context"

interface QuickAddDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Kept for "save & add another" (e.g. several problems of one contest). */
  prefill: QuickAddPrefill
}

/** Quick add (IMPLEMENTATION.md §9.4) — `N` from anywhere. */
export function QuickAddDialog({ open, onOpenChange, prefill }: QuickAddDialogProps) {
  const navigate = useNavigate()
  // Bumped by "save & add another" to remount a fresh form (and refocus the link field).
  const [formKey, setFormKey] = useState(0)

  function handleSaved(problem: ProblemDetail, again: boolean) {
    toast.success(`Logged ${problem.title}`, {
      action: { label: "Open", onClick: () => void navigate(`/problems/${problem.id}`) },
    })
    if (again) setFormKey((k) => k + 1)
    else onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-3 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New problem</DialogTitle>
          <DialogDescription>
            Paste a link, pick patterns, log the outcome — done in under 30 seconds.
          </DialogDescription>
        </DialogHeader>
        <QuickAddBody
          key={formKey}
          prefill={prefill}
          onSaved={handleSaved}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
