import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ProblemDetail } from "@cortex/shared"
import { EditDetailsForm } from "./edit-details-form"

interface EditDetailsDialogProps {
  problem: ProblemDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** "Edit details…" from the header's more menu: title, link, platform, external id, difficulty. */
export function EditDetailsDialog({ problem, open, onOpenChange }: EditDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit details</DialogTitle>
          <DialogDescription>
            Patterns, tags and source are edited in the side panel.
          </DialogDescription>
        </DialogHeader>
        {open && <EditDetailsForm problem={problem} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
