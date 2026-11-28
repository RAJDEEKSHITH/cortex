import { formatComplexity } from "@cortex/shared"
import { cn } from "@/lib/utils"

interface ComplexityBadgeProps {
  kind: "Time" | "Space"
  value: string
  className?: string
}

/** "Time O(n log n)" — mono, muted label; nothing when the complexity wasn't filled in. */
export function ComplexityBadge({ kind, value, className }: ComplexityBadgeProps) {
  const text = formatComplexity(value)
  if (text === "") return null
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-md bg-muted px-2 text-xs ring-1 ring-border ring-inset",
        className
      )}
    >
      <span className="text-[11px] text-muted-foreground">{kind}</span>
      <span className="font-mono font-medium tabular-nums">{text}</span>
    </span>
  )
}
