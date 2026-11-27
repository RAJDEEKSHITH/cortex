import {
  BookOpenText,
  CircleCheck,
  CircleDashed,
  CircleX,
  Lightbulb,
  type LucideIcon,
} from "lucide-react"
import { OUTCOME_LABELS, type Outcome } from "@cortex/shared"
import { cn } from "@/lib/utils"
import { Hint } from "./hint"

interface OutcomeBadgeProps {
  /** null = not solved yet. */
  outcome: Outcome | null
  /** Icon with a tooltip (dense list rows) instead of icon + label. */
  iconOnly?: boolean
  className?: string
}

const OUTCOME_STYLE: Record<Outcome, { icon: LucideIcon; tone: string }> = {
  solved_alone: { icon: CircleCheck, tone: "text-easy" },
  needed_hint: { icon: Lightbulb, tone: "text-medium" },
  read_editorial: { icon: BookOpenText, tone: "text-highlight" },
  failed: { icon: CircleX, tone: "text-hard" },
}

const UNSOLVED = { icon: CircleDashed, tone: "text-muted-foreground" }

export function OutcomeBadge({ outcome, iconOnly = false, className }: OutcomeBadgeProps) {
  const { icon: Icon, tone } = outcome ? OUTCOME_STYLE[outcome] : UNSOLVED
  const label = outcome ? OUTCOME_LABELS[outcome] : "Unsolved"

  if (iconOnly) {
    return (
      <Hint content={label}>
        <span role="img" aria-label={label} className={cn("inline-flex", tone, className)}>
          <Icon className="size-4" />
        </span>
      </Hint>
    )
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <Icon className={cn("size-3.5", tone)} />
      {label}
    </span>
  )
}
