import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface SkeletonListProps {
  rows?: number
  rowClassName?: string
  className?: string
}

/** Loading placeholder for list views; widths vary so it doesn't read as a solid block. */
export function SkeletonList({ rows = 8, rowClassName, className }: SkeletonListProps) {
  return (
    <div aria-busy aria-label="Loading" className={cn("space-y-1.5", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn("flex h-11 items-center gap-3 px-3", rowClassName)}>
          <Skeleton className="size-4 rounded" />
          <Skeleton className="h-3.5" style={{ width: `${30 + ((i * 17) % 35)}%` }} />
          <Skeleton className="ml-auto h-3.5 w-10" />
          <Skeleton className="h-3.5 w-16" />
        </div>
      ))}
    </div>
  )
}
