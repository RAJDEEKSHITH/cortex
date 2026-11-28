import { CircleCheck, CircleDot, RotateCcw, type LucideIcon } from "lucide-react"
import { CONTEST_RESULT_LABELS, type ContestResult } from "@cortex/shared"
import { cn } from "@/lib/utils"

const STYLE: Record<ContestResult, { icon: LucideIcon; tone: string }> = {
  in_contest: { icon: CircleCheck, tone: "bg-easy/12 text-easy" },
  upsolve_pending: { icon: CircleDot, tone: "bg-medium/12 text-medium" },
  upsolved: { icon: RotateCcw, tone: "bg-primary/10 text-primary" },
}

interface ContestResultBadgeProps {
  result: ContestResult
  className?: string
}

/** "In contest" / "Upsolve pending" / "Upsolved" — icon + text, tinted. */
export function ContestResultBadge({ result, className }: ContestResultBadgeProps) {
  const { icon: Icon, tone } = STYLE[result]
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium whitespace-nowrap",
        tone,
        className
      )}
    >
      <Icon className="size-3" />
      {CONTEST_RESULT_LABELS[result]}
    </span>
  )
}
