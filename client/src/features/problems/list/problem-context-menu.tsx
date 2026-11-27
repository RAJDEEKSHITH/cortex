import type { ReactNode } from "react"
import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  History,
  Star,
  StarOff,
  Trash2,
  X,
  Columns3,
} from "lucide-react"
import { BOARD_COLUMNS, type ProblemListItem, type RevisionStatus } from "@cortex/shared"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import type { ProblemActions } from "./use-problem-actions"

const BOARD_ACTION: Record<Exclude<RevisionStatus, "none">, string> = {
  to_revise: "Add to To Revise",
  revising: "Move to Revising",
  confident: "Mark Confident",
}

interface ProblemContextMenuProps {
  /** The row that was right-clicked (null → the menu shows nothing). */
  item: ProblemListItem | null
  actions: ProblemActions
  onLogAttempt: (item: ProblemListItem) => void
  onDelete: (item: ProblemListItem) => void
  children: ReactNode
}

function Hint({ id }: { id: ShortcutId }) {
  return <ShortcutKbd id={id} className="ml-auto" />
}

/** One right-click menu for the whole list (§9.5 row interactions). */
export function ProblemContextMenu({
  item,
  actions,
  onLogAttempt,
  onDelete,
  children,
}: ProblemContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={<div />}>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        {item && (
          <>
            <ContextMenuItem onClick={() => actions.open(item)}>
              <ArrowUpRight /> Open <Hint id="list.open" />
            </ContextMenuItem>
            <ContextMenuItem disabled={!item.url} onClick={() => actions.openLink(item)}>
              <ExternalLink /> Open problem link <Hint id="list.open-link" />
            </ContextMenuItem>
            <ContextMenuSeparator />
            {BOARD_COLUMNS.filter((s) => s !== item.revisionStatus).map((status) => (
              <ContextMenuItem key={status} onClick={() => actions.setRevision(item, status)}>
                <Columns3 /> {BOARD_ACTION[status]}
                {status === "to_revise" && <Hint id="list.to-revise" />}
              </ContextMenuItem>
            ))}
            {item.revisionStatus !== "none" && (
              <ContextMenuItem onClick={() => actions.setRevision(item, "none")}>
                <X /> Remove from board
              </ContextMenuItem>
            )}
            <ContextMenuSeparator />
            <ContextMenuItem onClick={() => onLogAttempt(item)}>
              <History /> Log attempt… <Hint id="list.log-attempt" />
            </ContextMenuItem>
            <ContextMenuItem onClick={() => actions.toggleStar(item)}>
              {item.isStarred ? <StarOff /> : <Star />}
              {item.isStarred ? "Unstar" : "Star"} <Hint id="list.star" />
            </ContextMenuItem>
            <ContextMenuItem disabled={!item.url} onClick={() => actions.copyLink(item)}>
              <Copy /> Copy link
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onClick={() => onDelete(item)}>
              <Trash2 /> Delete…
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
