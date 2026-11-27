import {
  DIFFICULTY_LABEL_NAMES,
  PLATFORM_BY_ID,
  type DifficultyLabel,
  type PlatformId,
} from "@cortex/shared"
import { cn } from "@/lib/utils"

interface DifficultyBadgeProps {
  platform: PlatformId
  difficultyLabel: DifficultyLabel | null
  rating: number | null
  className?: string
}

const LABEL_CLASSES: Record<DifficultyLabel, string> = {
  easy: "bg-easy/12 text-easy",
  medium: "bg-medium/12 text-medium",
  hard: "bg-hard/12 text-hard",
}

// IMPLEMENTATION.md §9.3: <1200 easy, 1200–1799 primary, 1800–2199 medium, ≥2200 hard.
function ratingTone(rating: number): string {
  if (rating < 1200) return "text-easy"
  if (rating < 1800) return "text-primary"
  if (rating < 2200) return "text-medium"
  return "text-hard"
}

const BASE =
  "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] font-medium tabular-nums"

/** Label pill (Easy/Medium/Hard) or rating pill, in the platform's own terms. Nothing if unset. */
export function DifficultyBadge({
  platform,
  difficultyLabel,
  rating,
  className,
}: DifficultyBadgeProps) {
  const preferRating = PLATFORM_BY_ID[platform].difficultyKind === "rating"
  const showRating = rating != null && (preferRating || difficultyLabel === null)

  if (showRating) {
    return (
      <span
        className={cn(
          BASE,
          "bg-muted font-mono ring-1 ring-border ring-inset",
          ratingTone(rating),
          className
        )}
      >
        {rating}
      </span>
    )
  }
  if (difficultyLabel) {
    return (
      <span className={cn(BASE, LABEL_CLASSES[difficultyLabel], className)}>
        {DIFFICULTY_LABEL_NAMES[difficultyLabel]}
      </span>
    )
  }
  return null
}
