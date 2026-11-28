import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface RatingDeltaProps {
  /** null = not known (unrated, or a rating is missing). */
  delta: number | null
  className?: string
}

/** Rating change with sign and arrow (color is never the only signal). */
export function RatingDelta({ delta, className }: RatingDeltaProps) {
  if (delta === null) return <span className={cn("text-muted-foreground", className)}>—</span>
  const Icon = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus
  const text = delta > 0 ? `+${delta}` : delta < 0 ? `−${-delta}` : "0"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        delta > 0 ? "text-easy" : delta < 0 ? "text-hard" : "text-muted-foreground",
        className
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      <span className="sr-only">{delta > 0 ? "up" : delta < 0 ? "down" : "unchanged"}</span>
      {text}
    </span>
  )
}
