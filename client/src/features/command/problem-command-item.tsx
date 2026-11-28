import { FileText, History } from "lucide-react"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { PlatformBadge } from "@/components/common/platform-badge"
import { CommandItem, CommandShortcut } from "@/components/ui/command"
import type { RecentProblem } from "./recent-problems"
import { SnippetText } from "./snippet-text"

interface ProblemCommandItemProps {
  value: string
  problem: RecentProblem
  snippet?: string
  recent?: boolean
  onSelect: () => void
}

/** A problem row: title (+ where the search matched), platform and difficulty. */
export function ProblemCommandItem({
  value,
  problem,
  snippet,
  recent = false,
  onSelect,
}: ProblemCommandItemProps) {
  const Icon = recent ? History : FileText
  return (
    <CommandItem value={value} onSelect={onSelect} className="gap-2.5 py-2">
      <Icon className="text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="truncate">{problem.title}</div>
        {snippet ? (
          <div className="truncate text-xs text-muted-foreground">
            <SnippetText snippet={snippet} />
          </div>
        ) : null}
      </div>
      {/* The shortcut slot also hides cmdk's unused check icon. */}
      <CommandShortcut className="flex shrink-0 items-center gap-1.5 tracking-normal">
        <PlatformBadge platform={problem.platform} />
        <DifficultyBadge
          platform={problem.platform}
          difficultyLabel={problem.difficultyLabel}
          rating={problem.rating}
        />
      </CommandShortcut>
    </CommandItem>
  )
}
