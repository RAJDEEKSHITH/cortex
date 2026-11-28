import { SkeletonList } from "@/components/common/skeleton-list"
import { Skeleton } from "@/components/ui/skeleton"

export function ContestDetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading contest" className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-7 w-2/3 max-w-lg" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-[74px] rounded-xl" />
        ))}
      </div>
      <SkeletonList rows={4} />
    </div>
  )
}
