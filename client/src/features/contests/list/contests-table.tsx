import type { MouseEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { format } from "date-fns"
import { formatRelative, parseDateStr, type ContestListItem } from "@cortex/shared"
import { Hint } from "@/components/common/hint"
import { PlatformBadge } from "@/components/common/platform-badge"
import { RatingDelta } from "@/components/common/rating-delta"
import { ContestCounts } from "./contest-counts"

const HEAD = "h-9 px-3 text-left text-xs font-medium text-muted-foreground"
const CELL = "h-11 px-3"

/** Contests, newest first (§9.11). A row click opens the contest; the name is the keyboard path. */
export function ContestsTable({ contests }: { contests: ContestListItem[] }) {
  const navigate = useNavigate()

  function onRowClick(event: MouseEvent<HTMLTableRowElement>, id: number) {
    if ((event.target as HTMLElement).closest("a, button")) return
    void navigate(`/contests/${id}`)
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
      <table className="w-full min-w-[640px] table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b">
            <th className={`${HEAD} w-28`}>Date</th>
            <th className={HEAD}>Contest</th>
            <th className={`${HEAD} w-20 text-right`}>Rank</th>
            <th className={`${HEAD} w-28 text-right`}>Rating</th>
            <th className={`${HEAD} w-36`}>Problems</th>
          </tr>
        </thead>
        <tbody>
          {contests.map((c) => (
            <tr
              key={c.id}
              onClick={(e) => onRowClick(e, c.id)}
              className="cursor-pointer border-b transition-colors duration-150 last:border-0 hover:bg-muted/60"
            >
              <td className={`${CELL} text-[13px] whitespace-nowrap text-muted-foreground`}>
                <Hint content={formatRelative(c.date)}>
                  <time dateTime={c.date} className="tabular-nums">
                    {format(parseDateStr(c.date), "MMM d, yyyy")}
                  </time>
                </Hint>
              </td>
              <td className={CELL}>
                <span className="flex min-w-0 items-center gap-2">
                  <PlatformBadge platform={c.platform} />
                  <Link
                    to={`/contests/${c.id}`}
                    title={c.name}
                    className="truncate font-medium outline-none hover:text-primary focus-visible:underline"
                  >
                    {c.name}
                  </Link>
                  {!c.isRated && (
                    <span className="shrink-0 rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground">
                      Unrated
                    </span>
                  )}
                </span>
              </td>
              <td className={`${CELL} text-right tabular-nums`}>
                {c.rank === null ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  `#${c.rank.toLocaleString()}`
                )}
              </td>
              <td className={`${CELL} text-right`}>
                <span className="inline-flex items-center justify-end gap-2 tabular-nums">
                  {c.ratingAfter !== null && <span>{c.ratingAfter}</span>}
                  <RatingDelta delta={c.ratingDelta} className="w-14 justify-end text-xs" />
                </span>
              </td>
              <td className={CELL}>
                <ContestCounts contest={c} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
