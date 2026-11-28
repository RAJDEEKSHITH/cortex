import type { ReactNode } from "react"
import { Eye, type LucideIcon } from "lucide-react"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"

interface SessionSectionProps {
  icon: LucideIcon
  title: string
  revealed: boolean
  /** Next in line for Space — shows the key hint. */
  isNext: boolean
  onReveal: () => void
  children: ReactNode
}

/** A section that stays hidden until revealed, so you recall before you read. */
export function SessionSection({
  icon: Icon,
  title,
  revealed,
  isNext,
  onReveal,
  children,
}: SessionSectionProps) {
  return (
    <section aria-label={title} className="rounded-xl border bg-card">
      <header className="flex h-10 items-center gap-2 px-4 text-[13px] font-medium">
        <Icon className="size-4 text-muted-foreground" />
        {title}
      </header>
      {revealed ? (
        <div className="border-t px-4 py-3.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
          {children}
        </div>
      ) : (
        <button
          type="button"
          onClick={onReveal}
          className="flex w-full items-center justify-center gap-2 border-t px-4 py-5 text-[13px] text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Eye className="size-4" />
          Recall it first, then reveal
          {isNext && <ShortcutKbd id="session.reveal" className="ml-1" />}
        </button>
      )}
    </section>
  )
}
