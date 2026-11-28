import { useRef, useState } from "react"
import { format, parseISO } from "date-fns"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { backupSchema, type Backup } from "@cortex/shared"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useImportBackup } from "./hooks/use-backup"

interface Picked {
  fileName: string
  backup: Backup
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

function summary(b: Pick<Backup, "problems" | "attempts" | "contests" | "todos">): string {
  return [
    plural(b.problems.length, "problem"),
    plural(b.attempts.length, "attempt"),
    plural(b.contests.length, "contest"),
    plural(b.todos.length, "todo"),
  ].join(", ")
}

function exportedOn(iso: string): string | null {
  const date = parseISO(iso)
  return Number.isNaN(date.getTime()) ? null : format(date, "MMM d, yyyy, HH:mm")
}

/** Reads and checks the file in the browser first, so a wrong file never reaches the confirm step. */
async function readBackup(file: File): Promise<Backup> {
  let json: unknown
  try {
    json = JSON.parse(await file.text())
  } catch {
    throw new Error("The file isn't valid JSON.")
  }
  const parsed = backupSchema.safeParse(json)
  if (parsed.success) return parsed.data
  const issue = parsed.error.issues[0]
  const where = issue?.path.length ? `${issue.path.join(".")}: ` : ""
  throw new Error(`${where}${issue?.message ?? "Unexpected format"}`)
}

export function ImportBackupButton() {
  const input = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  const importBackup = useImportBackup()

  async function onFile(file: File | undefined) {
    if (!file) return
    try {
      setPicked({ fileName: file.name, backup: await readBackup(file) })
    } catch (error) {
      toast.error("That isn't a Cortex backup", {
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  function confirm() {
    if (!picked) return
    importBackup.mutate(picked.backup, {
      onSuccess: () => {
        toast.success("Backup imported", { description: summary(picked.backup) })
        setPicked(null)
      },
    })
  }

  const when = picked ? exportedOn(picked.backup.exportedAt) : null

  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          void onFile(e.target.files?.[0])
          // Picking the same file again must fire onChange again.
          e.target.value = ""
        }}
      />
      <Button variant="outline" className="gap-2" onClick={() => input.current?.click()}>
        <Upload /> Import…
      </Button>
      <ConfirmDialog
        open={picked !== null}
        onOpenChange={(open) => {
          if (!open && !importBackup.isPending) setPicked(null)
        }}
        title="Replace all data with this backup?"
        description={
          picked && (
            <>
              <span className="font-medium text-foreground">{picked.fileName}</span>
              {when && <> (exported {when})</>} has {summary(picked.backup)}.{" "}
              <strong className="font-medium text-foreground">
                Everything currently in Cortex is replaced
              </strong>{" "}
              — a copy of the current database is saved to the backups folder first.
            </>
          )
        }
        confirmLabel="Replace everything"
        destructive
        pending={importBackup.isPending}
        onConfirm={confirm}
      />
    </>
  )
}
