import { PLATFORM_BY_ID, type PlatformId } from "@cortex/shared"
import { cn } from "@/lib/utils"

interface PlatformBadgeProps {
  platform: PlatformId
  className?: string
}

/** Short, neutral platform code ("LC", "CF"); full name on hover and for screen readers. */
export function PlatformBadge({ platform, className }: PlatformBadgeProps) {
  const { name, short } = PLATFORM_BY_ID[platform]
  return (
    <abbr
      title={name}
      className={cn(
        "inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md bg-muted px-1.5 font-mono text-[10.5px] font-medium tracking-wide text-muted-foreground no-underline ring-1 ring-border ring-inset",
        className
      )}
    >
      {short}
    </abbr>
  )
}
