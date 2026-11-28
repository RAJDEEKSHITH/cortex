import { useState } from "react"
import { format, parseISO } from "date-fns"
import { toast } from "sonner"
import type { BackupFile, ImportResponse } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ErrorState } from "@/components/common/error-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { isSafetyCopy } from "./backup-file"
import { BackupRow } from "./backup-row"
import { CopyPathButton } from "./copy-path-button"
import { useBackups, useRestoreBackup } from "./hooks/use-backup"

const SHOWN = 8

const plural = (n = 0, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

function summary({ imported: i }: ImportResponse): string {
  return [
    plural(i.problems, "problem"),
    plural(i.attempts, "attempt"),
    plural(i.contests, "contest"),
    plural(i.todos, "todo"),
  ].join(", ")
}

export function BackupsCard() {
  const backups = useBackups()
  const restore = useRestoreBackup()
  const [restoring, setRestoring] = useState<BackupFile | null>(null)

  function confirmRestore() {
    if (!restoring) return
    restore.mutate(restoring.name, {
      onSuccess: (result) => {
        toast.success(`Restored ${restoring.name}`, { description: summary(result) })
        setRestoring(null)
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Automatic backups</CardTitle>
        <CardDescription>
          A copy of the database is saved once a day when the server starts, and a safety copy
          before every import or restore. The newest 14 of each kind are kept. Restore puts
          everything back the way it was in that file.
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
                  <BackupRow key={file.name} file={file} onRestore={setRestoring} />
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
      <ConfirmDialog
        open={restoring !== null}
        onOpenChange={(open) => {
          if (!open && !restore.isPending) setRestoring(null)
        }}
        title="Restore this backup?"
        description={
          restoring && (
            <>
              <strong className="font-medium text-foreground">
                Everything currently in Cortex is replaced
              </strong>{" "}
              with <span className="font-medium text-foreground">{restoring.name}</span>
              {isSafetyCopy(restoring) ? " (the data from just before that import or restore)" : ""}
              , saved {format(parseISO(restoring.modifiedAt), "MMM d, yyyy, HH:mm")}. What you have
              now is kept as a safety copy in this list, so you can switch back.
            </>
          )
        }
        confirmLabel="Restore"
        destructive
        pending={restore.isPending}
        onConfirm={confirmRestore}
      />
    </Card>
  )
}
