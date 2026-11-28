import { DatabaseBackup } from "lucide-react"
import type { BackupFile } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { ErrorState } from "@/components/common/error-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { CopyPathButton } from "./copy-path-button"
import { useBackups } from "./hooks/use-backup"

const SHOWN = 8

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function BackupRow({ file }: { file: BackupFile }) {
  const preImport = file.name.startsWith("cortex-pre-import-")
  return (
    <li className="flex items-center gap-3 py-2 text-sm">
      <DatabaseBackup className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{file.name}</span>
      {preImport && (
        <span className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground sm:inline">
          before import
        </span>
      )}
      <span className="w-16 shrink-0 text-right text-muted-foreground tabular-nums">
        {formatSize(file.sizeBytes)}
      </span>
      <DateText
        value={file.modifiedAt}
        className="w-20 shrink-0 text-right text-muted-foreground"
      />
    </li>
  )
}

export function BackupsCard() {
  const backups = useBackups()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Automatic backups</CardTitle>
        <CardDescription>
          A copy of the database is saved once a day when the server starts, and before every
          import. The newest 14 of each kind are kept.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {backups.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : backups.isError ? (
          <ErrorState
            title="Couldn't load backups"
            message={errorMessage(backups.error)}
            onRetry={() => void backups.refetch()}
          />
        ) : (
          <>
            <div className="flex items-center gap-2 rounded-lg bg-muted/60 py-1.5 pr-1.5 pl-3">
              <code
                className="min-w-0 flex-1 truncate font-mono text-[13px]"
                title={backups.data.dir}
              >
                {backups.data.dir}
              </code>
              <CopyPathButton path={backups.data.dir} />
            </div>
            {backups.data.files.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">
                No backups yet — the first one is written the next time the server starts.
              </p>
            ) : (
              <ul className="divide-y">
                {backups.data.files.slice(0, SHOWN).map((file) => (
                  <BackupRow key={file.name} file={file} />
                ))}
              </ul>
            )}
            {backups.data.files.length > SHOWN && (
              <p className="text-xs text-muted-foreground">
                and {backups.data.files.length - SHOWN} older in the folder
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
