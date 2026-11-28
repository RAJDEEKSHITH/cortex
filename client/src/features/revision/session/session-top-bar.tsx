import { X } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { LogoMark } from "@/components/common/logo-mark"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"

interface SessionTopBarProps {
  /** 0-based index of the current problem; `total` = queue length. */
  position: number
  total: number
  /** The board, with the session's filters. */
  exitTo: string
}

/** Exit (Esc), title and a "3 / 12" progress bar. */
export function SessionTopBar({ position, total, exitTo }: SessionTopBarProps) {
  const shown = Math.min(position + 1, total)
  const progress = total === 0 ? 0 : Math.min(position / total, 1)

  return (
    <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center gap-4 px-6">
        <LogoMark className="size-6" />
        <h1 className="text-sm font-semibold">Revision session</h1>
        {total > 0 && (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs text-muted-foreground tabular-nums">
              {shown} / {total}
            </span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-muted">
              <div
                className="bg-primary h-full origin-left rounded-full transition-transform duration-250 ease-out"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link to={exitTo} />}
          className={total > 0 ? "gap-2" : "ml-auto gap-2"}
        >
          <X /> Exit <ShortcutKbd id="global.escape" />
        </Button>
      </div>
    </header>
  )
}
