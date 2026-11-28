import { memo } from "react"
import { format, parseISO } from "date-fns"
import { CalendarClock, History } from "lucide-react"
import { REVISION_STATUS_LABELS, type BoardCard, type BoardColumn } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { Hint } from "@/components/common/hint"
import { PatternChip } from "@/components/common/pattern-chip"
import { PlatformBadge } from "@/components/common/platform-badge"
import { timeInColumn } from "./board-model"

interface BoardCardBodyProps {
  card: BoardCard
  column: BoardColumn
}

/**
 * Card content, shared by the sortable card and the drag overlay. Memoized so keyboard selection
 * (which re-renders every card wrapper) doesn't rebuild the badges and tooltips of every card.
 */
export const BoardCardBody = memo(function BoardCardBody({ card, column }: BoardCardBodyProps) {
  const [first, second, ...rest] = card.patterns
  const changedAt = card.revisionStatusChangedAt

  return (
    <>
      <p className="line-clamp-2 text-[13px] leading-snug font-medium">{card.title}</p>
      <div className="mt-2 flex items-center gap-1.5">
        <PlatformBadge platform={card.platform} />
        <DifficultyBadge
          platform={card.platform}
          difficultyLabel={card.difficultyLabel}
          rating={card.rating}
        />
      </div>
      {first && (
        <div className="mt-2 flex min-w-0 items-center gap-1">
          <PatternChip pattern={first} showCategory={false} className="max-w-[48%]" />
          {second && <PatternChip pattern={second} showCategory={false} className="max-w-[40%]" />}
          {rest.length > 0 && (
            <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              +{rest.length}
            </span>
          )}
        </div>
      )}
      <div className="mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground">
        {changedAt && <TimeInColumn changedAt={changedAt} column={column} />}
        {card.lastActivityOn && (
          <span className="ml-auto inline-flex items-center gap-1">
            <History className="size-3" />
            <DateText value={card.lastActivityOn} />
            {card.revisionCount > 0 && (
              <Hint
                content={`${card.revisionCount} revision${card.revisionCount === 1 ? "" : "s"}`}
              >
                <span className="tabular-nums">· {card.revisionCount}×</span>
              </Hint>
            )}
          </span>
        )}
      </div>
    </>
  )
})

function TimeInColumn({ changedAt, column }: { changedAt: string; column: BoardColumn }) {
  const span = timeInColumn(changedAt)
  const since = format(parseISO(changedAt), "EEE, MMM d")
  return (
    <Hint content={`In ${REVISION_STATUS_LABELS[column]} since ${since}`}>
      <span className="inline-flex items-center gap-1 tabular-nums">
        <CalendarClock className="size-3" />
        {span === "today" ? "moved today" : `${span} in column`}
      </span>
    </Hint>
  )
}
