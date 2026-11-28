import { BookOpen, Code, RotateCcw, type LucideIcon } from "lucide-react"
import { ATTEMPT_TYPE_LABELS, type AttemptType } from "@cortex/shared"
import { cn } from "@/lib/utils"

const ICONS: Record<AttemptType, LucideIcon> = {
  solve: Code,
  revision: BookOpen,
  resolve: RotateCcw,
}

/** Timeline node: the attempt type as an icon in a small ring. */
export function AttemptTypeIcon({ type, className }: { type: AttemptType; className?: string }) {
  const Icon = ICONS[type]
  return (
    <span
      role="img"
      aria-label={ATTEMPT_TYPE_LABELS[type]}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full bg-card text-muted-foreground ring-1 ring-border",
        className
      )}
    >
      <Icon className="size-3.5" />
    </span>
  )
}
