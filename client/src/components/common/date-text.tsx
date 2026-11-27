import { format, parseISO } from "date-fns"
import { formatRelative, isValidDateStr, localDateOfIso, parseDateStr } from "@cortex/shared"
import { cn } from "@/lib/utils"
import { Hint } from "./hint"

interface DateTextProps {
  /** A local date (`YYYY-MM-DD`) or an ISO timestamp. */
  value: string
  className?: string
}

const DAY_FORMAT = "EEEE, MMMM d, yyyy"

/** "3d ago" with the full date (and time, for timestamps) in a tooltip. */
export function DateText({ value, className }: DateTextProps) {
  const isDay = isValidDateStr(value)
  const day = isDay ? value : localDateOfIso(value)
  const full = isDay
    ? format(parseDateStr(value), DAY_FORMAT)
    : format(parseISO(value), `${DAY_FORMAT}, HH:mm`)

  return (
    <Hint content={full}>
      <time dateTime={value} className={cn("whitespace-nowrap tabular-nums", className)}>
        {formatRelative(day)}
      </time>
    </Hint>
  )
}
