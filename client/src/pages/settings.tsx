import { Settings } from "lucide-react"
import { ComingSoon } from "@/components/common/coming-soon"
import { ErrorState } from "@/components/common/error-state"
import { PageHeader } from "@/components/common/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useHealth } from "@/features/settings/hooks/use-health"

function AboutCard() {
  const health = useHealth()

  if (health.isError) {
    return <ErrorState message={health.error.message} onRetry={() => void health.refetch()} />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>About</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[8rem_1fr] gap-y-2">
          <dt className="text-muted-foreground">Version</dt>
          <dd className="font-mono tabular-nums">
            {health.isPending ? <Skeleton className="h-4 w-16" /> : health.data.version}
          </dd>
          <dt className="text-muted-foreground">Database</dt>
          <dd className="min-w-0 font-mono text-[13px] break-all">
            {health.isPending ? <Skeleton className="h-4 w-72" /> : health.data.dbPath}
          </dd>
        </dl>
      </CardContent>
    </Card>
  )
}

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Theme, backups and your data." />
      <div className="space-y-6">
        <AboutCard />
        <ComingSoon icon={Settings} title="Theme, backups & export" step="8.3" />
      </div>
    </>
  )
}
