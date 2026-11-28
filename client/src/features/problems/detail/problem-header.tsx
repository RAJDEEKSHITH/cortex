import { ArrowLeft, ExternalLink, Star } from "lucide-react"
import { Link } from "react-router-dom"
import { CONTEST_RESULT_LABELS, type ProblemDetail, type RevisionStatus } from "@cortex/shared"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { PlatformBadge } from "@/components/common/platform-badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { cn } from "@/lib/utils"
import { EditableTitle } from "./editable-title"
import { ProblemMoreMenu } from "./problem-more-menu"
import { RevisionMenu } from "./revision-menu"

interface ProblemHeaderProps {
  problem: ProblemDetail
  onRename: (title: string) => void
  onToggleStar: () => void
  onOpenLink: () => void
  onRevisionChange: (status: RevisionStatus) => void
  onEditDetails: () => void
  onCopyLink: () => void
  onDelete: () => void
}

function ShortcutTip({ label, id }: { label: string; id: ShortcutId }) {
  return (
    <>
      {label} <ShortcutKbd id={id} />
    </>
  )
}

/** §9.6 header: back link, editable title, badges, star / link / revision / more. */
export function ProblemHeader({
  problem,
  onRename,
  onToggleStar,
  onOpenLink,
  onRevisionChange,
  onEditDetails,
  onCopyLink,
  onDelete,
}: ProblemHeaderProps) {
  const starLabel = problem.isStarred ? "Unstar" : "Star"

  return (
    <header className="space-y-3">
      <Link
        to="/problems"
        className="inline-flex items-center gap-1 rounded-md text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeft className="size-3.5" /> Problems
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 space-y-2">
          <EditableTitle value={problem.title} onSave={onRename} />
          <div className="flex flex-wrap items-center gap-1.5">
            <PlatformBadge platform={problem.platform} />
            <DifficultyBadge
              platform={problem.platform}
              difficultyLabel={problem.difficultyLabel}
              rating={problem.rating}
            />
            {problem.contestResult && (
              <span className="inline-flex h-5 items-center rounded-md bg-muted px-1.5 text-[11px] font-medium text-muted-foreground">
                {CONTEST_RESULT_LABELS[problem.contestResult]}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={starLabel}
                  aria-pressed={problem.isStarred}
                  onClick={onToggleStar}
                />
              }
            >
              <Star
                className={cn(
                  "transition-colors",
                  problem.isStarred ? "fill-medium text-medium" : "text-muted-foreground"
                )}
              />
            </TooltipTrigger>
            <TooltipContent>
              <ShortcutTip label={starLabel} id="problem.star" />
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  className="gap-2"
                  disabled={!problem.url}
                  onClick={onOpenLink}
                />
              }
            >
              <ExternalLink /> Open
            </TooltipTrigger>
            <TooltipContent>
              {problem.url ? (
                <ShortcutTip label="Open problem link" id="problem.open-link" />
              ) : (
                "No link saved"
              )}
            </TooltipContent>
          </Tooltip>

          <RevisionMenu status={problem.revisionStatus} onChange={onRevisionChange} />
          <ProblemMoreMenu
            hasUrl={problem.url !== null}
            onEditDetails={onEditDetails}
            onCopyLink={onCopyLink}
            onDelete={onDelete}
          />
        </div>
      </div>
    </header>
  )
}
