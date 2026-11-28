import { Clock, Ellipsis, Pencil, Trash2 } from "lucide-react"
import { ATTEMPT_TYPE_LABELS, MISTAKES, type Attempt } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AttemptTypeIcon } from "./attempt-type-icon"

interface AttemptItemProps {
  attempt: Attempt
  onEdit: () => void
  onDelete: () => void
}

/** One timeline entry: type, date, outcome, time, mistakes, notes; edit / delete in a menu. */
export function AttemptItem({ attempt, onEdit, onDelete }: AttemptItemProps) {
  return (
    <li className="group/attempt relative flex gap-3 pb-5 last:pb-0">
      {/* The rail between nodes; the last item has none below it. */}
      <span
        aria-hidden
        className="absolute top-8 bottom-0 left-3.5 w-px -translate-x-1/2 bg-border group-last/attempt:hidden"
      />
      <AttemptTypeIcon type={attempt.type} className="relative mt-0.5" />
      <div className="min-w-0 flex-1 rounded-xl border bg-card px-4 py-3 transition-colors group-hover/attempt:border-ring/30">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[13px] font-medium">{ATTEMPT_TYPE_LABELS[attempt.type]}</span>
          {attempt.outcome && <OutcomeBadge outcome={attempt.outcome} />}
          {attempt.timeTakenMin !== null && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
              <Clock className="size-3.5" /> {attempt.timeTakenMin} min
            </span>
          )}
          <span className="ml-auto flex items-center gap-1">
            <DateText value={attempt.date} className="text-xs text-muted-foreground" />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Attempt actions"
                    className="text-muted-foreground"
                  />
                }
              >
                <Ellipsis />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={onEdit}>
                  <Pencil /> Edit…
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  <Trash2 /> Delete…
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </span>
        </div>
        {attempt.mistakes.length > 0 && (
          <ul aria-label="Mistakes" className="mt-2 flex flex-wrap gap-1">
            {attempt.mistakes.map((id) => (
              <li
                key={id}
                title={MISTAKES[id].description}
                className="inline-flex h-5 items-center rounded-md bg-hard/10 px-1.5 text-[11px] font-medium text-hard"
              >
                {MISTAKES[id].name}
              </li>
            ))}
          </ul>
        )}
        {attempt.notes.trim() !== "" && (
          <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-wrap text-muted-foreground">
            {attempt.notes}
          </p>
        )}
      </div>
    </li>
  )
}
