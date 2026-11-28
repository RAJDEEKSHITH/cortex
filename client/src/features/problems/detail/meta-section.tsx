import type { ReactNode } from "react"
import { Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MetaSectionProps {
  title: string
  /** Shows a pencil button (hidden while editing). */
  onEdit?: () => void
  editing?: boolean
  children: ReactNode
}

/** A titled block of the problem meta panel. */
export function MetaSection({ title, onEdit, editing = false, children }: MetaSectionProps) {
  return (
    <section aria-label={title} className="group/meta space-y-2">
      <div className="flex h-6 items-center justify-between">
        <h2 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
        {onEdit && !editing && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Edit ${title.toLowerCase()}`}
            onClick={onEdit}
            className="text-muted-foreground opacity-60 transition-opacity group-hover/meta:opacity-100 focus-visible:opacity-100"
          >
            <Pencil />
          </Button>
        )}
      </div>
      {children}
    </section>
  )
}
