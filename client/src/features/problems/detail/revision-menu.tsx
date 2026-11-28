import { ChevronDown } from "lucide-react"
import { REVISION_STATUS_LABELS, REVISION_STATUSES, type RevisionStatus } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { isRevisionStatus, REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"

const LABEL: Record<RevisionStatus, string> = {
  ...REVISION_STATUS_LABELS,
  none: "Not on board",
}

interface RevisionMenuProps {
  status: RevisionStatus
  onChange: (status: RevisionStatus) => void
}

/** Revision board status picker for the problem header. */
export function RevisionMenu({ status, onChange }: RevisionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" className="gap-2" aria-label={`Revision: ${LABEL[status]}`} />
        }
      >
        <span aria-hidden className={cn("size-2 rounded-full", REVISION_DOT[status])} />
        {LABEL[status]}
        <ChevronDown className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between">
            Revision board
            <span className="flex items-center gap-1.5 font-normal">
              cycle <ShortcutKbd id="problem.cycle-revision" />
            </span>
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={status}
            onValueChange={(value: unknown) => {
              if (isRevisionStatus(value)) onChange(value)
            }}
          >
            {REVISION_STATUSES.map((s) => (
              <DropdownMenuRadioItem key={s} value={s}>
                <span aria-hidden className={cn("size-2 rounded-full", REVISION_DOT[s])} />
                {LABEL[s]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
