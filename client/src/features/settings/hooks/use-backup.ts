import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  todayLocal,
  type Backup,
  type BackupList,
  type ImportResponse,
  type MarkdownExportResponse,
} from "@cortex/shared"
import { clearRecentProblems } from "@/features/command/recent-problems"
import { api } from "@/lib/api"
import { qk } from "@/lib/query-keys"

export function useBackups() {
  return useQuery({
    queryKey: qk.backups,
    queryFn: () => api.get<BackupList>("/backups"),
  })
}

/** Saves `blob` as a file through a temporary link (no extra dependency). */
function saveFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.click()
  // Revoked on the next tick: some browsers start reading the blob after click() returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

/**
 * Fetched rather than linked, so a server error becomes a toast instead of a broken download.
 * Returns the file name it saved.
 */
export async function downloadJsonBackup(): Promise<string> {
  const dump = await api.get<Backup>("/export/json")
  const fileName = `cortex-backup-${todayLocal()}.json`
  saveFile(new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" }), fileName)
  return fileName
}

export function useDownloadBackup() {
  return useMutation({
    mutationFn: downloadJsonBackup,
    meta: { errorTitle: "Couldn't export the backup" },
  })
}

export function useImportBackup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (backup: Backup) => api.post<ImportResponse>("/import/json", backup),
    onSuccess: () => {
      clearRecentProblems()
      // Every cached view is stale now (and the backups list has the pre-import copy).
      return queryClient.invalidateQueries()
    },
    meta: { errorTitle: "Import failed — nothing was changed" },
  })
}

/** Replaces all data with an automatic SQLite backup (the server keeps a safety copy first). */
export function useRestoreBackup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) =>
      api.post<ImportResponse>(`/backups/${encodeURIComponent(name)}/restore`),
    onSuccess: () => {
      clearRecentProblems()
      return queryClient.invalidateQueries()
    },
    meta: { errorTitle: "Restore failed — nothing was changed" },
  })
}

export function useExportMarkdown() {
  return useMutation({
    mutationFn: () => api.post<MarkdownExportResponse>("/export/markdown"),
    meta: { errorTitle: "Couldn't export Markdown" },
  })
}
