import { OUTCOME_LABELS, OUTCOMES, type Outcome } from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { cn } from "@/lib/utils"

// Same tones as OutcomeBadge, so the bar reads like the outcome icons elsewhere.
const SEGMENT_TONE: Record<Outcome, string> = {
  solved_alone: "bg-easy",
  needed_hint: "bg-medium",
  read_editorial: "bg-highlight",
  failed: "bg-hard",
}

interface HonestyBarProps {
  byOutcome: Record<Outcome, number>
}

/** Thin stacked bar of how first solves went (solved alone / hint / editorial). */
export function HonestyBar({ byOutcome }: HonestyBarProps) {
  const total = OUTCOMES.reduce((sum, o) => sum + byOutcome[o], 0)
  const parts = OUTCOMES.filter((o) => byOutcome[o] > 0)
  const summary = parts.map((o) => `${OUTCOME_LABELS[o]} ${byOutcome[o]}`).join(" · ")

  if (total === 0) return <div aria-hidden className="h-1.5 rounded-full bg-muted" />

  return (
    <Hint
      content={
        <ul className="space-y-0.5 tabular-nums">
          {parts.map((o) => (
            <li key={o} className="flex items-center gap-2">
              <span aria-hidden className={cn("size-2 rounded-full", SEGMENT_TONE[o])} />
              {OUTCOME_LABELS[o]}
              <span className="ml-auto pl-3">{byOutcome[o]}</span>
            </li>
          ))}
        </ul>
      }
    >
      <div
        role="img"
        aria-label={`First solves: ${summary}`}
        tabIndex={0}
        className="flex h-1.5 gap-px overflow-hidden rounded-full bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {parts.map((o) => (
          <span
            key={o}
            className={SEGMENT_TONE[o]}
            style={{ width: `${(byOutcome[o] / total) * 100}%` }}
          />
        ))}
      </div>
    </Hint>
  )
}
