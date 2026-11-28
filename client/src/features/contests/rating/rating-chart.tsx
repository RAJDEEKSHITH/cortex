import { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, type DotItemDotProps } from "recharts"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import { ratingScale, timeScale, type ChartPoint } from "./rating-scale"
import { RatingTooltip } from "./rating-tooltip"

const CONFIG = { rating: { label: "Rating", color: "var(--chart-1)" } } satisfies ChartConfig

// One rating chart per page, so fixed gradient ids are safe.
const STROKE_ID = "rating-stroke"
const FILL_ID = "rating-fill"

function deltaStroke(delta: number | null) {
  if (delta === null || delta === 0) return "stroke-primary"
  return delta > 0 ? "stroke-easy" : "stroke-hard"
}

function RatingDot({ cx, cy, index, payload }: DotItemDotProps) {
  if (cx === undefined || cy === undefined) return null
  const point = payload as ChartPoint
  return (
    <circle
      key={`dot-${index}`}
      cx={cx}
      cy={cy}
      r={3}
      strokeWidth={2}
      className={cn("fill-card", deltaStroke(point.ratingDelta))}
    />
  )
}

/** Rating after each rated contest on a time axis; clicking a point opens that contest. */
export function RatingChart({ points }: { points: ChartPoint[] }) {
  const navigate = useNavigate()
  const x = useMemo(() => timeScale(points), [points])
  const y = useMemo(() => ratingScale(points), [points])

  return (
    <ChartContainer
      config={CONFIG}
      className="aspect-auto h-60 w-full cursor-pointer [&_.recharts-cartesian-axis-tick_text]:tabular-nums"
    >
      <AreaChart
        data={points}
        margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
        onClick={(state) => {
          if (state.activeIndex == null) return
          const point = points[Number(state.activeIndex)]
          if (point) void navigate(`/contests/${point.contestId}`)
        }}
      >
        <defs>
          {/* userSpaceOnUse: a flat line has a zero-height bounding box, which would hide a bbox gradient. */}
          <linearGradient
            id={STROKE_ID}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="100%"
            y2="0"
          >
            <stop offset="0%" style={{ stopColor: "var(--brand-from)" }} />
            <stop offset="100%" style={{ stopColor: "var(--brand-to)" }} />
          </linearGradient>
          <linearGradient id={FILL_ID} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--color-rating)", stopOpacity: 0.22 }} />
            <stop offset="100%" style={{ stopColor: "var(--color-rating)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={x.domain}
          ticks={x.ticks}
          tickFormatter={x.format}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          domain={y.domain}
          ticks={y.ticks}
          allowDataOverflow
          tickLine={false}
          axisLine={false}
          tickMargin={4}
          width={40}
        />
        <ChartTooltip
          cursor={{ strokeDasharray: "4 4" }}
          content={({ active, payload }) => (
            <RatingTooltip active={active} point={payload[0]?.payload as ChartPoint | undefined} />
          )}
        />
        <Area
          dataKey="rating"
          type="monotone"
          stroke={`url(#${STROKE_ID})`}
          strokeWidth={2.25}
          fill={`url(#${FILL_ID})`}
          dot={RatingDot}
          activeDot={{ r: 5, strokeWidth: 2, className: "fill-primary stroke-card" }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  )
}
