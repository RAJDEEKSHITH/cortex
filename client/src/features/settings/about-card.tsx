import { APP_NAME, APP_TAGLINE } from "@cortex/shared"
import { ErrorState } from "@/components/common/error-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { CopyPathButton } from "./copy-path-button"
import { useHealth } from "./hooks/use-health"

export function AboutCard() {
  const health = useHealth()

  if (health.isError) {
    return (
      <ErrorState
        title="Can't reach the server"
        message={errorMessage(health.error)}
        onRetry={() => void health.refetch()}
      />
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>About</CardTitle>
        <CardDescription>
          {APP_NAME} — {APP_TAGLINE}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-y-2 text-sm">
          <dt className="text-muted-foreground">Version</dt>
          <dd className="font-mono tabular-nums">
            {health.isPending ? <Skeleton className="h-4 w-16" /> : health.data.version}
          </dd>
          <dt className="text-muted-foreground">Database</dt>
          <dd className="flex min-w-0 items-center gap-1">
            {health.isPending ? (
              <Skeleton className="h-4 w-72" />
            ) : (
              <>
                <code className="min-w-0 truncate font-mono text-[13px]" title={health.data.dbPath}>
                  {health.data.dbPath}
                </code>
                <CopyPathButton path={health.data.dbPath} />
              </>
            )}
          </dd>
        </dl>
      </CardContent>
    </Card>
  )
}
