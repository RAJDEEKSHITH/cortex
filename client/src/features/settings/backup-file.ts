import type { BackupFile } from "@cortex/shared"

/** The copy the server saves right before an import or restore replaces everything. */
export const isSafetyCopy = (file: BackupFile) => file.name.startsWith("cortex-pre-import-")
