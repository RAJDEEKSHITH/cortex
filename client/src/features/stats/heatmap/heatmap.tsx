import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react"
import type { HeatmapDay, HeatmapMode } from "@cortex/shared"
import { cn } from "@/lib/utils"
import {
  CELL,
  LEFT_GUTTER,
  PITCH,
  TOP_GUTTER,
  WEEKDAY_LABELS,
  layoutHeatmap,
  type HeatCell,
} from "./heatmap-layout"
import { HEAT_FILL, dayLabel } from "./heatmap-text"
import { HeatmapTooltip, type TooltipAnchor } from "./heatmap-tooltip"

interface HeatmapProps {
  days: HeatmapDay[]
  mode: HeatmapMode
  today: string
  onSelectDay: (date: string) => void
}

const STEP: Partial<Record<string, number>> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
}

function cellIndex(target: EventTarget): number | null {
  if (!(target instanceof Element)) return null
  const raw = target.getAttribute("data-index")
  return raw === null ? null : Number(raw)
}

/** GitHub-style contribution grid: week columns × Sun→Sat rows, keyboard navigable (§9.13.2). */
export function Heatmap({ days, mode, today, onSelectDay }: HeatmapProps) {
  const layout = useMemo(() => layoutHeatmap(days), [days])
  const rows = useMemo(
    () => Array.from({ length: 7 }, (_, row) => layout.cells.filter((c) => c.row === row)),
    [layout]
  )
  const todayIndex = layout.cells.findIndex((c) => c.date === today)
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const [tip, setTip] = useState<{ cell: HeatCell; anchor: TooltipAnchor } | null>(null)

  // Roving tab stop: the focused cell, else today, else the last day of the span.
  const tabIndex = focusIndex ?? (todayIndex >= 0 ? todayIndex : layout.cells.length - 1)
  const isFuture = (cell: HeatCell) => cell.date > today

  function showTip(element: Element, index: number) {
    const cell = layout.cells[index]
    if (!cell) return
    const r = element.getBoundingClientRect()
    setTip({ cell, anchor: { x: r.left + r.width / 2, y: r.top } })
  }

  function onPointerOver(event: PointerEvent<SVGSVGElement>) {
    const index = cellIndex(event.target)
    if (index === null) setTip(null)
    else showTip(event.target as Element, index)
  }

  function select(index: number) {
    const cell = layout.cells[index]
    if (cell && !isFuture(cell)) onSelectDay(cell.date)
  }

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const current = cellIndex(event.target)
    if (current === null) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      select(current)
      return
    }
    const last = layout.cells.length - 1
    const step = STEP[event.key]
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? last : step ? current + step : null
    if (next === null || next < 0 || next > last) return
    event.preventDefault()
    setFocusIndex(next)
    const element = event.currentTarget.querySelector(`[data-index="${next}"]`)
    if (element instanceof SVGElement) element.focus()
  }

  return (
    <>
      <svg
        role="grid"
        aria-label={mode === "all" ? "Activity heatmap" : "Solves heatmap"}
        width={layout.width}
        height={layout.height}
        className="block shrink-0 select-none"
        onPointerOver={onPointerOver}
        onPointerLeave={() => setTip(null)}
        onClick={(event) => {
          const index = cellIndex(event.target)
          if (index !== null) select(index)
        }}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          const index = cellIndex(event.target)
          if (index !== null) showTip(event.target as Element, index)
        }}
        onBlur={() => setTip(null)}
      >
        <g aria-hidden className="fill-muted-foreground text-[10px]">
          {layout.months.map((m) => (
            <text key={`${m.col}-${m.label}`} x={LEFT_GUTTER + m.col * PITCH} y={10}>
              {m.label}
            </text>
          ))}
          {WEEKDAY_LABELS.map((d) => (
            <text key={d.label} x={0} y={TOP_GUTTER + d.row * PITCH + CELL - 2}>
              {d.label}
            </text>
          ))}
        </g>
        {rows.map((cells, row) => (
          <g key={row} role="row">
            {cells.map((cell) => {
              const future = isFuture(cell)
              return (
                <rect
                  key={cell.date}
                  role="gridcell"
                  data-index={cell.index}
                  tabIndex={cell.index === tabIndex ? 0 : -1}
                  aria-label={dayLabel(cell, mode)}
                  aria-disabled={future || undefined}
                  x={LEFT_GUTTER + cell.col * PITCH + 0.5}
                  y={TOP_GUTTER + cell.row * PITCH + 0.5}
                  width={CELL - 1}
                  height={CELL - 1}
                  rx={2}
                  className={cn(
                    HEAT_FILL[cell.level],
                    "stroke-foreground/[0.06] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                    future ? "opacity-40" : "cursor-pointer"
                  )}
                />
              )
            })}
          </g>
        ))}
        {todayIndex >= 0 && <TodayRing cell={layout.cells[todayIndex]} />}
      </svg>
      {tip && <HeatmapTooltip anchor={tip.anchor}>{dayLabel(tip.cell, mode)}</HeatmapTooltip>}
    </>
  )
}

const RING_STROKE = 1.5

/**
 * Drawn inside the cell (the stroke is centred on the path, so inset by half of it): today is
 * always in the last column and often the bottom row, where an outer ring was clipped by the
 * SVG edge and looked like it spilled out of the grid.
 */
function TodayRing({ cell }: { cell: HeatCell | undefined }) {
  if (!cell) return null
  const inset = RING_STROKE / 2
  return (
    <rect
      aria-hidden
      x={LEFT_GUTTER + cell.col * PITCH + inset}
      y={TOP_GUTTER + cell.row * PITCH + inset}
      width={CELL - RING_STROKE}
      height={CELL - RING_STROKE}
      rx={2}
      className="pointer-events-none fill-none stroke-highlight"
      strokeWidth={RING_STROKE}
    />
  )
}
