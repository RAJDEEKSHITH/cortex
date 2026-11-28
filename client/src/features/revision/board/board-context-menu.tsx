import type { ReactNode } from "react"
import { ArrowRightLeft, ArrowUpRight, ExternalLink, Play, X } from "lucide-react"
import {
  BOARD_COLUMNS,
  REVISION_STATUS_LABELS,
  type BoardCard,
  type BoardColumn,
} from "@cortex/shared"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { REVISION_DOT } from "@/lib/revision-status"
import { cn } from "@/lib/utils"
import { columnStep } from "./board-model"
import type { BoardActions } from "./use-board-actions"

interface BoardContextMenuProps {
  /** The right-clicked card and its column (null → nothing to show). */
  target: { card: BoardCard; column: BoardColumn } | null
  actions: BoardActions
  onRemove: (card: BoardCard) => void
  children: ReactNode
}

function Hint({ id }: { id: ShortcutId }) {
  return <ShortcutKbd id={id} className="ml-auto" />
}

function moveHint(from: BoardColumn, to: BoardColumn): ShortcutId | null {
  if (columnStep(from, -1) === to) return "board.move-left"
  if (columnStep(from, 1) === to) return "board.move-right"
  return null
}

/** One right-click menu for the whole board (§9.9). */
export function BoardContextMenu({ target, actions, onRemove, children }: BoardContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={<div />}>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-60">
        {target && (
          <>
            <ContextMenuItem onClick={() => actions.open(target.card)}>
              <ArrowUpRight /> Open <Hint id="board.open" />
            </ContextMenuItem>
            <ContextMenuItem
              disabled={!target.card.url}
              onClick={() => actions.openLink(target.card)}
            >
              <ExternalLink /> Open problem link
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuSub>
              <ContextMenuSubTrigger>
                <ArrowRightLeft /> Move to…
              </ContextMenuSubTrigger>
              <ContextMenuSubContent className="w-52">
                {BOARD_COLUMNS.filter((c) => c !== target.column).map((column) => {
                  const hint = moveHint(target.column, column)
                  return (
                    <ContextMenuItem
                      key={column}
                      onClick={() => actions.moveTo(target.card, column)}
                    >
                      <span
                        aria-hidden
                        className={cn("size-2 rounded-full", REVISION_DOT[column])}
                      />
                      {REVISION_STATUS_LABELS[column]}
                      {hint && <Hint id={hint} />}
                    </ContextMenuItem>
                  )
                })}
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuItem onClick={() => actions.startSession(target.card)}>
              <Play /> Start session with this
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onClick={() => onRemove(target.card)}>
              <X /> Remove from board <Hint id="board.remove" />
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}
