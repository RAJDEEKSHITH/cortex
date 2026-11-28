import { SearchX } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { Button } from "@/components/ui/button"
import { ContestDetailSkeleton } from "@/features/contests/detail/contest-detail-skeleton"
import { ContestDetailView } from "@/features/contests/detail/contest-detail-view"
import { useContest } from "@/features/contests/hooks/use-contests"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { ApiError, errorMessage } from "@/lib/api"

export function ContestDetailPage() {
  useShortcutScope("editor")
  const params = useParams()
  const id = Number(params.id)
  const validId = Number.isInteger(id) && id > 0
  const contest = useContest(id, { enabled: validId })

  const notFound = !validId || (contest.error instanceof ApiError && contest.error.status === 404)

  if (notFound) {
    return (
      <EmptyState
        icon={SearchX}
        title="Contest not found"
        description="It may have been deleted, or the link is wrong."
        action={
          <Button nativeButton={false} render={<Link to="/contests" />}>
            Back to contests
          </Button>
        }
        className="mt-8"
      />
    )
  }
  if (contest.isPending) return <ContestDetailSkeleton />
  if (contest.isError) {
    return (
      <ErrorState
        title="Couldn't load this contest"
        message={errorMessage(contest.error)}
        onRetry={() => void contest.refetch()}
      />
    )
  }
  // Keyed so the reflection draft resets when moving between contests.
  return <ContestDetailView key={contest.data.id} contest={contest.data} />
}
