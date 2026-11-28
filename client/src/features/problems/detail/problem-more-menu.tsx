import { Copy, Ellipsis, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ProblemMoreMenuProps {
  hasUrl: boolean
  onEditDetails: () => void
  onCopyLink: () => void
  onDelete: () => void
}

export function ProblemMoreMenu({
  hasUrl,
  onEditDetails,
  onCopyLink,
  onDelete,
}: ProblemMoreMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label="More actions" />}
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onEditDetails}>
          <Pencil /> Edit details…
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasUrl} onClick={onCopyLink}>
          <Copy /> Copy link
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 /> Delete…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
