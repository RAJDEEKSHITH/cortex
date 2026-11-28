import { SearchX } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { Button } from "@/components/ui/button"
import { ProblemDetailSkeleton } from "@/features/problems/detail/problem-detail-skeleton"
import { ProblemDetailView } from "@/features/problems/detail/problem-detail-view"
import { useProblem } from "@/features/problems/hooks/use-problems"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { ApiError, errorMessage } from "@/lib/api"

export function ProblemDetailPage() {
  useShortcutScope("problem-page")
  useShortcutScope("editor")
  const params = useParams()
  const id = Number(params.id)
  const validId = Number.isInteger(id) && id > 0
  const problem = useProblem(id, { enabled: validId })

  const notFound = !validId || (problem.error instanceof ApiError && problem.error.status === 404)

  if (notFound) {
    return (
      <EmptyState
        icon={SearchX}
        title="Problem not found"
        description="It may have been deleted, or the link is wrong."
        action={
          <Button nativeButton={false} render={<Link to="/problems" />}>
            Back to problems
          </Button>
        }
        className="mt-8"
      />
    )
  }
  if (problem.isPending) return <ProblemDetailSkeleton />
  if (problem.isError) {
    return (
      <ErrorState
        title="Couldn't load this problem"
        message={errorMessage(problem.error)}
        onRetry={() => void problem.refetch()}
      />
    )
  }
  // Keyed so per-problem UI state (open editors, drafts) resets when navigating between problems.
  return <ProblemDetailView key={problem.data.id} problem={problem.data} />
}
