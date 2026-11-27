import { Kbd } from "@/components/common/kbd"
import { cn } from "@/lib/utils"
import { SCOPE_LABELS, SHORTCUT_SCOPES, type ShortcutDef } from "./registry"

interface ShortcutListProps {
  shortcuts: readonly ShortcutDef[]
  /** Dense single-column layout for the overlay. */
  compact?: boolean
}

export function ShortcutList({ shortcuts, compact = false }: ShortcutListProps) {
  const groups = SHORTCUT_SCOPES.map((scope) => ({
    scope,
    items: shortcuts.filter((s) => s.scope === scope),
  })).filter((g) => g.items.length > 0)

  return (
    <div className={cn("grid gap-6", !compact && "lg:grid-cols-2 lg:items-start")}>
      {groups.map(({ scope, items }) => (
        <section key={scope} aria-labelledby={`shortcuts-${scope}`}>
          <h2
            id={`shortcuts-${scope}`}
            className="mb-2 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            {SCOPE_LABELS[scope]}
          </h2>
          <ul className={cn("divide-y rounded-xl", !compact && "border bg-card")}>
            {items.map((s) => (
              <li
                key={s.id}
                className={cn(
                  "flex items-center justify-between gap-4 py-2",
                  compact ? "px-1" : "px-4"
                )}
              >
                <span className="min-w-0 truncate">{s.description}</span>
                <Kbd keys={[...s.keys]} sequence={s.sequence} className="shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
