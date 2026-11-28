import { CircleCheck, Download, FileText, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyPathButton } from "./copy-path-button"
import { useDownloadBackup, useExportMarkdown } from "./hooks/use-backup"
import { ImportBackupButton } from "./import-backup"
import { SettingRow } from "./setting-row"

export function DataCard() {
  const download = useDownloadBackup()
  const markdown = useExportMarkdown()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your data</CardTitle>
        <CardDescription>
          Everything lives in one SQLite file on this machine. Export it, move it, or read it
          without Cortex.
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <SettingRow
          title="JSON backup"
          description="Every problem, note, solution, attempt, contest and todo in one file."
          action={
            <Button
              variant="outline"
              className="gap-2"
              disabled={download.isPending}
              onClick={() =>
                download.mutate(undefined, {
                  onSuccess: (fileName) => toast.success(`Saved ${fileName}`),
                })
              }
            >
              {download.isPending ? <Loader2 className="animate-spin" /> : <Download />}
              Download
            </Button>
          }
        />
        <SettingRow
          title="Import a JSON backup"
          description="Replaces all data with the file's contents. The current database is copied to the backups folder first."
          action={<ImportBackupButton />}
        />
        <SettingRow
          title="Markdown export"
          description="One .md file per problem — frontmatter, key insight, notes, solutions and history — grouped by platform."
          action={
            <Button
              variant="outline"
              className="gap-2"
              disabled={markdown.isPending}
              onClick={() => markdown.mutate()}
            >
              {markdown.isPending ? <Loader2 className="animate-spin" /> : <FileText />}
              Export
            </Button>
          }
        >
          {markdown.data && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/60 py-1.5 pr-1.5 pl-3 text-sm motion-safe:animate-in motion-safe:fade-in-0">
              <CircleCheck className="size-4 shrink-0 text-easy" />
              <span className="shrink-0 tabular-nums">
                {markdown.data.files} {markdown.data.files === 1 ? "file" : "files"} in
              </span>
              <code
                className="min-w-0 flex-1 truncate font-mono text-[13px]"
                title={markdown.data.path}
              >
                {markdown.data.path}
              </code>
              <CopyPathButton path={markdown.data.path} />
            </div>
          )}
        </SettingRow>
      </CardContent>
    </Card>
  )
}
