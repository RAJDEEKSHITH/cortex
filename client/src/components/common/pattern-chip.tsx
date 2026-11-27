import { PATTERN_CATEGORY_BY_ID, PATTERNS, type PatternId } from "@cortex/shared"
import { cn } from "@/lib/utils"

interface PatternChipProps {
  pattern: PatternId
  /** Hide the category prefix where space is tight. */
  showCategory?: boolean
  className?: string
}

/** "Dynamic Programming · Bitmask DP" — truncates, full text on hover. */
export function PatternChip({ pattern, showCategory = true, className }: PatternChipProps) {
  const { name, categoryId } = PATTERNS[pattern]
  const category = PATTERN_CATEGORY_BY_ID[categoryId].name
  return (
    <span
      title={`${category} · ${name}`}
      className={cn(
        "inline-flex h-5 max-w-56 min-w-0 items-center gap-1 rounded-md bg-secondary px-1.5 text-[11px] text-secondary-foreground",
        className
      )}
    >
      {showCategory && (
        <>
          <span className="min-w-0 shrink truncate text-muted-foreground">{category}</span>
          <span aria-hidden className="text-muted-foreground/60">
            ·
          </span>
        </>
      )}
      <span className="min-w-0 truncate font-medium">{name}</span>
    </span>
  )
}
