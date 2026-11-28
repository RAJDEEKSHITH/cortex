import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  icon?: LucideIcon
  /** Extra classes for the icon (e.g. a tone when the stat is "on"). */
  iconClassName?: string
  value: ReactNode
  /** Change vs the previous window (usually a `StatDelta`). */
  delta?: ReactNode
  /** Small line under the value. */
  sub?: ReactNode
  /** Dims the card while newer numbers load (old numbers stay readable). */
  stale?: boolean
  className?: string
}

/** Dashboard stat: label, big number, delta vs the previous window, optional subtitle (§9.3). */
export function StatCard({
  label,
  icon: Icon,
  iconClassName,
  value,
  delta,
  sub,
  stale = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col rounded-xl bg-card px-4 py-3.5 ring-1 ring-foreground/10 transition-opacity duration-150",
        stale && "opacity-60",
        className
      )}
    >
      <dt className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">{label}</span>
        {Icon && <Icon aria-hidden className={cn("size-4 shrink-0", iconClassName)} />}
      </dt>
      <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">
          {value}
        </span>
        {delta}
      </dd>
      {sub && (
        <dd className="mt-auto truncate pt-2 text-xs text-muted-foreground tabular-nums">{sub}</dd>
      )}
    </div>
  )
}
