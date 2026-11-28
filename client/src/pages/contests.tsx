import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, Trophy } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { PageHeader } from "@/components/common/page-header"
import { SkeletonList } from "@/components/common/skeleton-list"
import { Button } from "@/components/ui/button"
import { ContestDialog } from "@/features/contests/form/contest-dialog"
import { useContests } from "@/features/contests/hooks/use-contests"
import { ContestsTable } from "@/features/contests/list/contests-table"
import { RatingChartCard } from "@/features/contests/rating/rating-chart-card"
import { UpsolveQueue } from "@/features/contests/upsolve-queue"
import { errorMessage } from "@/lib/api"

export function ContestsPage() {
  const navigate = useNavigate()
  const contests = useContests()
  const [creating, setCreating] = useState(false)
  const noContests = contests.isSuccess && contests.data.length === 0

  const newContest = (
    <Button onClick={() => setCreating(true)} className="gap-2">
      <Plus /> New contest
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Contests"
        description="Ratings, ranks and your upsolve queue."
        actions={newContest}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {!noContests && <RatingChartCard onNewContest={() => setCreating(true)} />}
          {contests.isPending ? (
            <div className="rounded-xl bg-card p-2 ring-1 ring-foreground/10">
              <SkeletonList rows={6} />
            </div>
          ) : contests.isError ? (
            <ErrorState
              title="Couldn't load contests"
              message={errorMessage(contests.error)}
              onRetry={() => void contests.refetch()}
            />
          ) : noContests ? (
            <EmptyState
              icon={Trophy}
              title="No contests yet"
              description="Log a contest to track rank and rating, and keep an upsolve queue of what you didn't finish."
              action={newContest}
            />
          ) : (
            <ContestsTable contests={contests.data} />
          )}
        </div>
        <UpsolveQueue />
      </div>

      <ContestDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(contest) => {
          setCreating(false)
          toast.success(`Created ${contest.name}`)
          void navigate(`/contests/${contest.id}`)
        }}
      />
    </>
  )
}
