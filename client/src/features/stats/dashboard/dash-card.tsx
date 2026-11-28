import { useId, type ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { ChartNoAxesColumn, RotateCw, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

interface DashCardProps<T> {
  title: string
  /** Header controls (back button, link to a page). */
  action?: ReactNode
  query: UseQueryResult<T>
  isEmpty: (data: T) => boolean
  empty?: { icon?: LucideIcon; title?: string; action?: ReactNode }
  skeletonRows?: number
  children: (data: T) => ReactNode
  className?: string
}

/** Dashboard card shell with the loading / error / empty states every card needs (§9.13). */
export function DashCard<T>({
  title,
  action,
  query,
  isEmpty,
  empty,
  skeletonRows = 5,
  children,
  className,
}: DashCardProps<T>) {
  const titleId = useId()
  const EmptyIcon = empty?.icon ?? ChartNoAxesColumn

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10",
        className
      )}
    >
      <header className="mb-3 flex min-h-7 items-center justify-between gap-2">
        <h2 id={titleId} className="truncate font-medium">
          {title}
        </h2>
        {action}
      </header>
      {query.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: skeletonRows }, (_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-1.5 w-full" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center"
        >
          <p className="text-sm text-muted-foreground">{errorMessage(query.error)}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
            className="gap-1.5"
          >
            <RotateCw /> Retry
          </Button>
        </div>
      ) : isEmpty(query.data) ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <div className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
            <EmptyIcon className="size-4" />
          </div>
          <p className="text-sm text-muted-foreground">
            {empty?.title ?? "No activity in this window"}
          </p>
          {empty?.action}
        </div>
      ) : (
        <div
          className={cn(
            "flex-1 transition-opacity duration-150",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          {children(query.data)}
        </div>
      )}
    </section>
  )
}
