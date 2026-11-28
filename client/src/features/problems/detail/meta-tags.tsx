import { useState } from "react"
import { Link } from "react-router-dom"
import { TagInput } from "../tag-input"
import { EmptyValue } from "./empty-value"
import { InlineEditor } from "./inline-editor"
import { MetaSection } from "./meta-section"
import type { SaveProblem } from "./use-problem-patch"

interface MetaTagsProps {
  tags: string[]
  save: SaveProblem
  pending: boolean
}

export function MetaTags({ tags, save, pending }: MetaTagsProps) {
  const [draft, setDraft] = useState<string[] | null>(null)

  return (
    <MetaSection title="Tags" editing={draft !== null} onEdit={() => setDraft(tags)}>
      {draft !== null ? (
        <InlineEditor
          pending={pending}
          onCancel={() => setDraft(null)}
          onSave={() => save({ tags: draft }, () => setDraft(null))}
        >
          <TagInput value={draft} onChange={setDraft} />
        </InlineEditor>
      ) : tags.length === 0 ? (
        <EmptyValue onClick={() => setDraft([])}>Add tags</EmptyValue>
      ) : (
        <ul className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                to={`/problems?tag=${encodeURIComponent(tag)}`}
                className="inline-flex h-6 items-center rounded-md bg-secondary px-1.5 text-[11px] text-secondary-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="text-muted-foreground">#</span>
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </MetaSection>
  )
}
