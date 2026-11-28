import { useState } from "react"
import { Plus } from "lucide-react"
import {
  CONTEST_RESULT_LABELS,
  CONTEST_RESULTS,
  SOURCE_LABELS,
  SOURCES,
  type ContestResult,
  type ProblemDetail,
  type Source,
} from "@cortex/shared"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Button } from "@/components/ui/button"
import { ContestQuickCreate } from "@/features/contests/contest-quick-create"
import { ContestSelect } from "@/features/contests/contest-select"
import { InlineEditor } from "./inline-editor"
import { MetaSection } from "./meta-section"
import { SourceView } from "./source-view"
import type { SaveProblem } from "./use-problem-patch"

const SOURCE_OPTIONS: SegmentOption<Source>[] = SOURCES.map((s) => ({
  value: s,
  label: SOURCE_LABELS[s],
}))

const RESULT_OPTIONS: SegmentOption<ContestResult>[] = CONTEST_RESULTS.map((r) => ({
  value: r,
  label: CONTEST_RESULT_LABELS[r],
}))

interface Draft {
  source: Source
  contestId: number | null
  contestResult: ContestResult
}

interface MetaSourceProps {
  problem: ProblemDetail
  save: SaveProblem
  pending: boolean
}

/** Practice / contest, the linked contest and how it went there. */
export function MetaSource({ problem, save, pending }: MetaSourceProps) {
  const [draft, setDraft] = useState<Draft | null>(null)
  const [creating, setCreating] = useState(false)

  function startEdit() {
    setCreating(false)
    setDraft({
      source: problem.source,
      contestId: problem.contestId,
      contestResult: problem.contestResult ?? "in_contest",
    })
  }

  function submit(d: Draft) {
    // The server rejects a practice problem that still carries contest fields.
    const patch =
      d.source === "practice" ? { source: d.source, contestId: null, contestResult: null } : d
    save(patch, () => setDraft(null))
  }

  return (
    <MetaSection title="Source" editing={draft !== null} onEdit={startEdit}>
      {draft !== null ? (
        <InlineEditor
          pending={pending}
          onCancel={() => setDraft(null)}
          onSave={() => submit(draft)}
        >
          <SegmentedControl
            aria-label="Source"
            options={SOURCE_OPTIONS}
            value={draft.source}
            onChange={(source) => source && setDraft({ ...draft, source })}
          />
          {draft.source === "contest" && (
            <div className="space-y-2 rounded-lg border border-dashed p-2.5">
              {creating ? (
                <ContestQuickCreate
                  platform={problem.platform}
                  onCancel={() => setCreating(false)}
                  onCreated={(id) => {
                    setDraft({ ...draft, contestId: id })
                    setCreating(false)
                  }}
                />
              ) : (
                <div className="space-y-1">
                  <ContestSelect
                    value={draft.contestId}
                    onChange={(contestId) => setDraft({ ...draft, contestId })}
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    className="text-muted-foreground"
                    onClick={() => setCreating(true)}
                  >
                    <Plus /> New contest
                  </Button>
                </div>
              )}
              <SegmentedControl
                aria-label="Contest result"
                options={RESULT_OPTIONS}
                value={draft.contestResult}
                onChange={(contestResult) => contestResult && setDraft({ ...draft, contestResult })}
                className="w-full"
              />
            </div>
          )}
        </InlineEditor>
      ) : (
        <SourceView problem={problem} />
      )}
    </MetaSection>
  )
}
