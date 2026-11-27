import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { ShortcutScope } from "./registry"
import { filterShortcuts } from "./search"
import { useActiveShortcutScopes } from "./shortcut-context"
import { ShortcutList } from "./shortcut-list"

interface ShortcutsOverlayProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** `?` — Global + Navigation + the current page's shortcuts, with a link to the full list. */
export function ShortcutsOverlay({ open, onOpenChange }: ShortcutsOverlayProps) {
  const pageScopes = useActiveShortcutScopes()
  const scopes: ShortcutScope[] = ["global", "navigation", ...pageScopes]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Shortcuts available on this page.</DialogDescription>
        </DialogHeader>
        <ShortcutList shortcuts={filterShortcuts("", scopes)} compact />
        <Button
          variant="ghost"
          className="justify-self-end"
          nativeButton={false}
          render={<Link to="/shortcuts" onClick={() => onOpenChange(false)} />}
        >
          All shortcuts <ArrowRight />
        </Button>
      </DialogContent>
    </Dialog>
  )
}
