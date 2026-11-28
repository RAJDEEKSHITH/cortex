import { useState } from "react"
import { Link } from "react-router-dom"
import type { PatternId } from "@cortex/shared"
import { PatternChip } from "@/components/common/pattern-chip"
import { PatternPicker } from "../pattern-picker"
import { EmptyValue } from "./empty-value"
import { InlineEditor } from "./inline-editor"
import { MetaSection } from "./meta-section"
import type { SaveProblem } from "./use-problem-patch"

interface MetaPatternsProps {
  patterns: PatternId[]
  save: SaveProblem
  pending: boolean
}

export function MetaPatterns({ patterns, save, pending }: MetaPatternsProps) {
  const [draft, setDraft] = useState<PatternId[] | null>(null)

  return (
    <MetaSection title="Patterns" editing={draft !== null} onEdit={() => setDraft(patterns)}>
      {draft !== null ? (
        <InlineEditor
          pending={pending}
          onCancel={() => setDraft(null)}
          onSave={() => save({ patterns: draft }, () => setDraft(null))}
        >
          <PatternPicker value={draft} onChange={setDraft} />
        </InlineEditor>
      ) : patterns.length === 0 ? (
        <EmptyValue onClick={() => setDraft([])}>Add patterns</EmptyValue>
      ) : (
        <ul className="flex flex-wrap gap-1">
          {patterns.map((id) => (
            <li key={id} className="min-w-0">
              <Link
                to={`/problems?pattern=${id}`}
                className="block rounded-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <PatternChip
                  pattern={id}
                  className="h-6 max-w-full transition-colors hover:bg-accent"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </MetaSection>
  )
}
