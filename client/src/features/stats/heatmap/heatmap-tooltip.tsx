import type { ReactNode } from "react"
import { createPortal } from "react-dom"

export interface TooltipAnchor {
  /** Viewport coordinates of the cell's top center. */
  x: number
  y: number
}

/**
 * One shared tooltip for all ~365 cells (a Base UI tooltip per cell would mount hundreds of
 * popups). Portalled with fixed positioning so the card's horizontal scroll never clips it;
 * styled like the shadcn tooltip.
 */
export function HeatmapTooltip({
  anchor,
  children,
}: {
  anchor: TooltipAnchor
  children: ReactNode
}) {
  return createPortal(
    // Outer box positions (transform), inner box animates — an enter animation sets `transform`
    // too and would override the positioning while it runs.
    <div
      className="pointer-events-none fixed z-50"
      style={{ left: anchor.x, top: anchor.y - 6, transform: "translate(-50%, -100%)" }}
    >
      <div
        role="tooltip"
        className="rounded-md bg-foreground px-3 py-1.5 text-xs whitespace-nowrap text-background motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150"
      >
        {children}
      </div>
    </div>,
    document.body
  )
}
