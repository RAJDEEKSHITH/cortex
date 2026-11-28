import { ExternalLink, FileCode2, Lightbulb, NotebookText } from "lucide-react"
import type { ProblemDetail } from "@cortex/shared"
import { DifficultyBadge } from "@/components/common/difficulty-badge"
import { PatternChip } from "@/components/common/pattern-chip"
import { PlatformBadge } from "@/components/common/platform-badge"
import { RevisionStatusBadge } from "@/components/common/revision-status-badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { MarkdownViewer } from "@/features/markdown/markdown-viewer"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { ComplexityBadge } from "@/features/solutions/complexity-badge"
import type { SessionItem } from "./use-session"
import { SessionSection } from "./session-section"

interface SessionProblemProps {
  item: SessionItem
  /** Full problem (solutions, notes); undefined while loading. */
  detail: ProblemDetail | undefined
  revealed: number
  onReveal: (count: number) => void
  onOpenLink: () => void
}

function Muted({ children }: { children: string }) {
  return <p className="text-[13px] text-muted-foreground">{children}</p>
}

function Loading() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-3.5 w-3/4" />
      <Skeleton className="h-3.5 w-1/2" />
    </div>
  )
}

/** The problem being revised: header, then Key insight / Solutions / Notes behind reveals. */
export function SessionProblem({
  item,
  detail,
  revealed,
  onReveal,
  onOpenLink,
}: SessionProblemProps) {
  const { card } = item
  const keyInsight = detail?.keyInsight ?? card.keyInsight

  const sections = [
    {
      id: "insight",
      icon: Lightbulb,
      title: "Key insight",
      body: keyInsight.trim() ? (
        <MarkdownViewer source={keyInsight} />
      ) : (
        <Muted>No key insight written yet.</Muted>
      ),
    },
    {
      id: "solutions",
      icon: FileCode2,
      title: detail ? `Solutions (${detail.solutions.length})` : "Solutions",
      body: !detail ? (
        <Loading />
      ) : detail.solutions.length === 0 ? (
        <Muted>No solutions saved.</Muted>
      ) : (
        <div className="space-y-5">
          {detail.solutions.map((s) => (
            <article key={s.id} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[13px] font-semibold">{s.title}</h3>
                <ComplexityBadge kind="Time" value={s.timeComplexity} />
                <ComplexityBadge kind="Space" value={s.spaceComplexity} />
              </div>
              {s.bodyMd.trim() ? <MarkdownViewer source={s.bodyMd} /> : <Muted>No write-up.</Muted>}
            </article>
          ))}
        </div>
      ),
    },
    {
      id: "notes",
      icon: NotebookText,
      title: "Notes",
      body: !detail ? (
        <Loading />
      ) : detail.notesMd.trim() ? (
        <MarkdownViewer source={detail.notesMd} />
      ) : (
        <Muted>No notes.</Muted>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <header className="space-y-3 pb-2">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-balance">{card.title}</h2>
          <Button
            variant="outline"
            size="sm"
            disabled={!card.url}
            onClick={onOpenLink}
            className="shrink-0 gap-2"
          >
            <ExternalLink /> Open link <ShortcutKbd id="session.open-link" />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <RevisionStatusBadge status={item.from} />
          <PlatformBadge platform={card.platform} />
          <DifficultyBadge
            platform={card.platform}
            difficultyLabel={card.difficultyLabel}
            rating={card.rating}
          />
          {card.patterns.map((p) => (
            <PatternChip key={p} pattern={p} className="max-w-none" />
          ))}
        </div>
      </header>

      {sections.map((section, i) => (
        <SessionSection
          key={section.id}
          icon={section.icon}
          title={section.title}
          revealed={i < revealed}
          isNext={i === revealed}
          onReveal={() => onReveal(i + 1)}
          onRevealAll={() => onReveal(sections.length)}
        >
          {section.body}
        </SessionSection>
      ))}
    </div>
  )
}
