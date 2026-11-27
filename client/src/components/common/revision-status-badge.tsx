import { REVISION_STATUS_LABELS, type RevisionStatus } from "@cortex/shared"
import { cn } from "@/lib/utils"
import { Hint } from "./hint"

interface RevisionStatusBadgeProps {
  status: RevisionStatus
  /** Just the colored dot with a tooltip (dense list rows). */
  dotOnly?: boolean
  className?: string
}

const DOT: Record<RevisionStatus, string> = {
  none: "bg-muted-foreground/30",
  to_revise: "bg-medium",
  revising: "bg-primary",
  confident: "bg-easy",
}

const NOT_ON_BOARD = "Not on the revision board"

export function RevisionStatusBadge({
  status,
  dotOnly = false,
  className,
}: RevisionStatusBadgeProps) {
  const label = status === "none" ? NOT_ON_BOARD : REVISION_STATUS_LABELS[status]
  const dot = <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[status])} />

  if (dotOnly) {
    return (
      <Hint content={label}>
        <span role="img" aria-label={label} className={cn("inline-flex p-1", className)}>
          {dot}
        </span>
      </Hint>
    )
  }
  if (status === "none") return null
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1.5 rounded-md bg-muted px-1.5 text-[11px] font-medium",
        className
      )}
    >
      {dot}
      {label}
    </span>
  )
}
