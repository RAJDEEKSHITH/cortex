import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface SettingRowProps {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  /** Extra content under the row (e.g. a result line). */
  children?: ReactNode
  className?: string
}

/** Title + description on the left, the control on the right; stacks on narrow screens. */
export function SettingRow({ title, description, action, children, className }: SettingRowProps) {
  return (
    <div className={cn("py-4 first:pt-0 last:pb-0", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0 space-y-1">
          <div className="text-sm font-medium">{title}</div>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
      {children}
    </div>
  )
}
