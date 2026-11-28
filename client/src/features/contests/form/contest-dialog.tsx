import type { Contest, ContestDetail } from "@cortex/shared"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ContestForm } from "./contest-form"

interface ContestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit this contest; omitted = "New contest". */
  contest?: Contest
  onSaved: (contest: ContestDetail) => void
}

/** New / Edit contest (§9.11). */
export function ContestDialog({ open, onOpenChange, contest, onSaved }: ContestDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{contest ? "Edit contest" : "New contest"}</DialogTitle>
          <DialogDescription>
            {contest
              ? "Ratings and rank can be filled in once results are out."
              : "Log it now — rank and ratings can wait until results are out."}
          </DialogDescription>
        </DialogHeader>
        {open && <ContestForm contest={contest} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  )
}
