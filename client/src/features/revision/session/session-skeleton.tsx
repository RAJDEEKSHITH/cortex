import { Skeleton } from "@/components/ui/skeleton"

/** Loading placeholder for the session (also the lazy route's fallback). */
export function SessionSkeleton() {
  return (
    <div aria-busy aria-label="Loading session" className="space-y-4">
      <Skeleton className="h-7 w-2/3" />
      <div className="flex gap-1.5">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-8" />
        <Skeleton className="h-5 w-14" />
      </div>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-24 w-full rounded-xl" />
      ))}
    </div>
  )
}
