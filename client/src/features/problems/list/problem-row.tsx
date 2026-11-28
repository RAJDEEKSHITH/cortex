import { memo, type MouseEvent } from "react"
import { Link } from "react-router-dom"
import { FileCode2, Star } from "lucide-react"
import type { ProblemListItem } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { Hint } from "@/components/common/hint"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { PatternChip } from "@/components/common/pattern-chip"
import { PlatformBadge } from "@/components/common/platform-badge"
import { RevisionStatusBadge } from "@/components/common/revision-status-badge"
import { cn } from "@/lib/utils"

/**
 * Shared with the header row so columns line up. Solutions count from `lg`, patterns from `xl`:
 * at 1024px with the sidebar open the list is only ~690px wide, and the patterns column (which
 * fills its 17rem before the `1fr` title gets any space) would squeeze titles to nothing.
 */
export const ROW_GRID =
  "grid grid-cols-[1.75rem_minmax(0,1fr)_2.75rem_4rem_1.5rem_4.5rem_1.25rem] items-center gap-x-3 lg:grid-cols-[1.75rem_minmax(0,1fr)_2.75rem_4rem_1.5rem_2.5rem_4.5rem_1.25rem] xl:grid-cols-[1.75rem_minmax(0,1fr)_2.75rem_4rem_minmax(0,17rem)_1.5rem_2.5rem_4.5rem_1.25rem]"

interface ProblemRowProps {
  item: ProblemListItem
  selected: boolean
  onOpen: (item: ProblemListItem) => void
  /** Focus inside the row selects it, so `enter` acts on the focused row. */
  onSelect: (id: number) => void
  onToggleStar: (item: ProblemListItem) => void
}

/**
 * Memoized: `j`/`k` changes the selection on every key press, and only the two rows whose
 * `selected` flipped should re-render (the callbacks are stable, items keep their identity).
 */
export const ProblemRow = memo(function ProblemRow({
  item,
  selected,
  onOpen,
  onSelect,
  onToggleStar,
}: ProblemRowProps) {
  const [first, second, ...rest] = item.patterns

  function onClick(event: MouseEvent<HTMLLIElement>) {
    // Links and buttons inside the row do their own thing.
    if ((event.target as HTMLElement).closest("a, button")) return
    onOpen(item)
  }

  return (
    <li
      data-problem-id={item.id}
      data-selected={selected || undefined}
      onClick={onClick}
      onFocus={() => onSelect(item.id)}
      className={cn(
        ROW_GRID,
        "relative h-11 cursor-pointer rounded-lg px-2 transition-colors duration-150 hover:bg-muted/70",
        selected && "bg-primary/6 hover:bg-primary/8"
      )}
    >
      {selected && (
        <span
          aria-hidden
          className="bg-primary absolute top-2 bottom-2 left-0 w-0.5 rounded-full"
        />
      )}
      <button
        type="button"
        aria-label={item.isStarred ? "Unstar" : "Star"}
        aria-pressed={item.isStarred}
        onClick={() => onToggleStar(item)}
        className="grid size-7 place-items-center rounded-md text-muted-foreground/50 transition-colors hover:bg-muted hover:text-medium"
      >
        <Star
          className={cn(
            "size-4 transition-transform duration-150 motion-safe:active:scale-90",
            item.isStarred && "fill-medium text-medium"
          )}
        />
      </button>
      <Link
        to={`/problems/${item.id}`}
        className="truncate font-medium rounded-sm outline-none hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {item.title}
      </Link>
      <PlatformBadge platform={item.platform} />
      <span>
        <DifficultyBadge
          platform={item.platform}
          difficultyLabel={item.difficultyLabel}
          rating={item.rating}
        />
      </span>
      <span className="hidden min-w-0 items-center gap-1 xl:flex">
        {first && <PatternChip pattern={first} showCategory={false} className="max-w-32" />}
        {second && <PatternChip pattern={second} showCategory={false} className="max-w-32" />}
        {rest.length > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            +{rest.length}
          </span>
        )}
      </span>
      <OutcomeBadge outcome={item.firstOutcome} iconOnly />
      <span className="hidden text-xs text-muted-foreground lg:block">
        {item.solutionCount > 0 && (
          <Hint content={`${item.solutionCount} solution${item.solutionCount === 1 ? "" : "s"}`}>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <FileCode2 className="size-3.5" />
              {item.solutionCount}
            </span>
          </Hint>
        )}
      </span>
      <span className="text-right text-xs text-muted-foreground">
        {item.firstSolvedOn ? <DateText value={item.firstSolvedOn} /> : "—"}
      </span>
      <RevisionStatusBadge status={item.revisionStatus} dotOnly />
    </li>
  )
})
