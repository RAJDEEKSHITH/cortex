import { Skeleton } from "@/components/ui/skeleton"

/** Loading layout that matches the real page, so nothing jumps when data arrives. */
export function ProblemDetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading problem" className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-3.5 w-20" />
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-7 w-2/3" />
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-5 w-14" />
            </div>
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="size-8" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-28" />
          </div>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
        <div className="space-y-6">
          <Skeleton className="h-20 w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  )
}
