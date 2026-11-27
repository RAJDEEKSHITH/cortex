import { Kbd as KbdKey, KbdGroup } from "@/components/ui/kbd"
import { formatKeyPart, splitCombo } from "@/lib/keys"
import { cn } from "@/lib/utils"

interface KbdProps {
  /** One combo ("mod+k") or, with `sequence`, the keys pressed one after another (["g", "d"]). */
  keys: string | string[]
  sequence?: boolean
  /** `inverse` for use on primary (filled) buttons. */
  tone?: "default" | "inverse"
  className?: string
}

function Combo({ combo, tone }: { combo: string; tone: "default" | "inverse" }) {
  return (
    <KbdGroup>
      {splitCombo(combo).map((part) => (
        <KbdKey
          key={part}
          className={cn(
            "font-mono",
            tone === "inverse" && "bg-primary-foreground/20 text-primary-foreground"
          )}
        >
          {formatKeyPart(part)}
        </KbdKey>
      ))}
    </KbdGroup>
  )
}

export function Kbd({ keys, sequence = false, tone = "default", className }: KbdProps) {
  const list = typeof keys === "string" ? [keys] : keys

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {list.map((combo, i) => (
        <span key={combo + i} className="inline-flex items-center gap-1">
          {i > 0 && (
            <span className="text-[11px] text-muted-foreground">{sequence ? "then" : "or"}</span>
          )}
          <Combo combo={combo} tone={tone} />
        </span>
      ))}
    </span>
  )
}
