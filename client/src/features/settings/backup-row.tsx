import { DatabaseBackup, RotateCcw } from "lucide-react"
import type { BackupFile } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { Hint } from "@/components/common/hint"
import { Button } from "@/components/ui/button"
import { isSafetyCopy } from "./backup-file"

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface BackupRowProps {
  file: BackupFile
  onRestore: (file: BackupFile) => void
}

export function BackupRow({ file, onRestore }: BackupRowProps) {
  return (
    <li className="group/backup flex items-center gap-3 py-2 text-sm">
      <DatabaseBackup className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{file.name}</span>
      {isSafetyCopy(file) && (
        <Hint content="Saved automatically right before an import or restore replaced everything">
          <span className="hidden shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground sm:inline">
            safety copy
          </span>
        </Hint>
      )}
      <span className="w-16 shrink-0 text-right text-muted-foreground tabular-nums">
        {formatSize(file.sizeBytes)}
      </span>
      <DateText
        value={file.modifiedAt}
        className="w-20 shrink-0 text-right text-muted-foreground"
      />
      <Button
        variant="ghost"
        size="sm"
        className="shrink-0 text-muted-foreground hover:text-foreground"
        onClick={() => onRestore(file)}
      >
        <RotateCcw /> Restore
      </Button>
    </li>
  )
}
