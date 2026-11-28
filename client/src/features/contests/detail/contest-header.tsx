import { ArrowLeft, CalendarDays, Ellipsis, ExternalLink, Pencil, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { format } from "date-fns"
import { PLATFORM_BY_ID, parseDateStr, type ContestDetail } from "@cortex/shared"
import { PlatformBadge } from "@/components/common/platform-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ContestHeaderProps {
  contest: ContestDetail
  onEdit: () => void
  onDelete: () => void
}

/** §9.11 detail header: name, platform, date, link, rated; edit / delete. */
export function ContestHeader({ contest, onEdit, onDelete }: ContestHeaderProps) {
  return (
    <header className="space-y-3">
      <Link
        to="/contests"
        className="inline-flex items-center gap-1 rounded-md text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeft className="size-3.5" /> Contests
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{contest.name}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PlatformBadge platform={contest.platform} />
              {PLATFORM_BY_ID[contest.platform].name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              <time dateTime={contest.date}>
                {format(parseDateStr(contest.date), "EEEE, MMMM d, yyyy")}
              </time>
            </span>
            <span
              className={
                contest.isRated
                  ? "rounded-md bg-primary/10 px-1.5 text-[11px] leading-5 font-medium text-primary"
                  : "rounded-md bg-muted px-1.5 text-[11px] leading-5 font-medium"
              }
            >
              {contest.isRated ? "Rated" : "Unrated"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {contest.url && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href={contest.url} target="_blank" rel="noreferrer" />}
              className="gap-2"
            >
              <ExternalLink /> Open contest
            </Button>
          )}
          <Button variant="outline" onClick={onEdit} className="gap-2">
            <Pencil /> Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon" aria-label="More actions" />}
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 /> Delete contest…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
