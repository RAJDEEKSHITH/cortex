import {
  DIFFICULTY_LABEL_NAMES,
  DIFFICULTY_LABELS,
  OUTCOME_FILTERS,
  OUTCOME_LABELS,
  PLATFORMS,
  REVISION_STATUS_LABELS,
  REVISION_STATUSES,
  type DifficultyLabel,
  type OutcomeFilter,
  type PlatformId,
  type RevisionStatus,
} from "@cortex/shared"
import { OutcomeBadge } from "@/components/common/outcome-badge"
import { PlatformBadge } from "@/components/common/platform-badge"
import { RevisionStatusBadge } from "@/components/common/revision-status-badge"
import type { CheckOption } from "@/components/common/check-list"

export const NOT_ON_BOARD_LABEL = "Not on board"

export function revisionLabel(status: RevisionStatus): string {
  return status === "none" ? NOT_ON_BOARD_LABEL : REVISION_STATUS_LABELS[status]
}

export function outcomeFilterLabel(outcome: OutcomeFilter): string {
  return outcome === "unsolved" ? "Unsolved" : OUTCOME_LABELS[outcome]
}

export const PLATFORM_OPTIONS: CheckOption<PlatformId>[] = PLATFORMS.map((p) => ({
  value: p.id,
  searchText: `${p.name} ${p.short}`,
  label: (
    <>
      <PlatformBadge platform={p.id} />
      {p.name}
    </>
  ),
}))

export const DIFFICULTY_OPTIONS: CheckOption<DifficultyLabel>[] = DIFFICULTY_LABELS.map((d) => ({
  value: d,
  label: DIFFICULTY_LABEL_NAMES[d],
}))

export const REVISION_OPTIONS: CheckOption<RevisionStatus>[] = REVISION_STATUSES.map((s) => ({
  value: s,
  label: (
    <>
      <RevisionStatusBadge status={s} dotOnly className="p-0" />
      {revisionLabel(s)}
    </>
  ),
}))

export const OUTCOME_OPTIONS: CheckOption<OutcomeFilter>[] = OUTCOME_FILTERS.map((o) => ({
  value: o,
  label: (
    <>
      <OutcomeBadge outcome={o === "unsolved" ? null : o} iconOnly />
      {outcomeFilterLabel(o)}
    </>
  ),
}))
