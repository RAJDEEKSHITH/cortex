import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface FilterPopoverProps {
  label: string
  /** Number of active values; shown on the trigger, which turns "on" when > 0. */
  count?: number
  children: ReactNode
  contentClassName?: string
}

/** Toolbar filter button opening a popover with the filter's controls. */
export function FilterPopover({
  label,
  count = 0,
  children,
  contentClassName,
}: FilterPopoverProps) {
  const active = count > 0
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "gap-1.5 font-normal text-muted-foreground",
              active && "border-primary/40 bg-primary/5 text-foreground hover:bg-primary/10"
            )}
          />
        }
      >
        {label}
        {active && (
          <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums">
            {count}
          </span>
        )}
        <ChevronDown className="size-3.5 opacity-60" />
      </PopoverTrigger>
      <PopoverContent align="start" className={cn("w-64 p-1.5", contentClassName)}>
        {children}
      </PopoverContent>
    </Popover>
  )
}
