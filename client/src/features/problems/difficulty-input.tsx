import {
  DIFFICULTY_LABEL_NAMES,
  DIFFICULTY_LABELS,
  PLATFORM_BY_ID,
  RATING_MAX,
  RATING_MIN,
  type DifficultyLabel,
  type PlatformId,
} from "@cortex/shared"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const LABEL_TONE: Record<DifficultyLabel, string> = {
  easy: "text-easy aria-pressed:text-easy",
  medium: "text-medium aria-pressed:text-medium",
  hard: "text-hard aria-pressed:text-hard",
}

const LABEL_OPTIONS: SegmentOption<DifficultyLabel>[] = DIFFICULTY_LABELS.map((label) => ({
  value: label,
  label: DIFFICULTY_LABEL_NAMES[label],
  pressedClassName: LABEL_TONE[label],
}))

const QUICK_RATINGS = [800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400]

interface DifficultyInputProps {
  platform: PlatformId
  label: DifficultyLabel | null
  onLabelChange: (label: DifficultyLabel | null) => void
  /** Raw text of the rating input; parsed on save. */
  rating: string
  onRatingChange: (rating: string) => void
  id?: string
  invalid?: boolean
}

/** Easy / Medium / Hard for label platforms; a rating with quick picks for rated ones. */
export function DifficultyInput({
  platform,
  label,
  onLabelChange,
  rating,
  onRatingChange,
  id,
  invalid,
}: DifficultyInputProps) {
  if (PLATFORM_BY_ID[platform].difficultyKind === "label") {
    return (
      <SegmentedControl
        id={id}
        aria-label="Difficulty"
        options={LABEL_OPTIONS}
        value={label}
        onChange={onLabelChange}
        allowDeselect
        numberKeys
      />
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={RATING_MIN}
        max={RATING_MAX}
        step={100}
        placeholder="1500"
        value={rating}
        onChange={(e) => onRatingChange(e.target.value)}
        aria-invalid={invalid || undefined}
        className="w-24 font-mono tabular-nums"
      />
      <div className="flex flex-wrap gap-1">
        {QUICK_RATINGS.map((r) => (
          <button
            key={r}
            type="button"
            // Arrow keys on the input step by 100; the chips are a mouse shortcut, kept out of Tab order.
            tabIndex={-1}
            onClick={() => onRatingChange(String(r))}
            className={cn(
              "h-6 rounded-md px-1.5 font-mono text-[11px] text-muted-foreground tabular-nums transition-colors hover:bg-muted hover:text-foreground",
              rating === String(r) && "bg-primary/10 text-primary hover:bg-primary/15"
            )}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  )
}
