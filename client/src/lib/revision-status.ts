import { REVISION_STATUSES, type RevisionStatus } from "@cortex/shared"

/** Column colors (IMPLEMENTATION.md §4.2): To Revise = medium, Revising = primary, Confident = easy. */
export const REVISION_DOT: Record<RevisionStatus, string> = {
  none: "bg-muted-foreground/30",
  to_revise: "bg-medium",
  revising: "bg-primary",
  confident: "bg-easy",
}

/** `r` on the problem page: none → To Revise → Revising → Confident → none. */
export function nextRevisionStatus(status: RevisionStatus): RevisionStatus {
  const i = REVISION_STATUSES.indexOf(status)
  return REVISION_STATUSES[(i + 1) % REVISION_STATUSES.length] ?? "none"
}

export function isRevisionStatus(value: unknown): value is RevisionStatus {
  return REVISION_STATUSES.some((s) => s === value)
}
