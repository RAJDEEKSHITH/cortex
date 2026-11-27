import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface QuickAddDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Placeholder shell — the real form (IMPLEMENTATION.md §9.4) is built in step 3.2.
export function QuickAddDialog({ open, onOpenChange }: QuickAddDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New problem</DialogTitle>
          <DialogDescription>
            Paste a link, pick patterns, log the outcome — in under 30 seconds.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-lg bg-muted px-4 py-6 text-muted-foreground">
          <Sparkles className="size-4 text-primary" />
          The quick-add form arrives in step 3.2.
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
