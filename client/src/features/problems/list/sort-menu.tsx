import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react"
import { PROBLEM_SORTS, type ProblemSort, type SortOrder } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const SORT_LABELS: Record<ProblemSort, string> = {
  solved: "Solved date",
  activity: "Last activity",
  created: "Date added",
  title: "Title",
  rating: "Rating",
}

function orderLabels(sort: ProblemSort): Record<SortOrder, string> {
  if (sort === "title") return { asc: "A → Z", desc: "Z → A" }
  if (sort === "rating") return { asc: "Easiest first", desc: "Hardest first" }
  return { asc: "Oldest first", desc: "Newest first" }
}

interface SortMenuProps {
  sort: ProblemSort
  order: SortOrder
  onChange: (sort: ProblemSort, order: SortOrder) => void
}

export function SortMenu({ sort, order, onChange }: SortMenuProps) {
  const Icon = order === "asc" ? ArrowUpNarrowWide : ArrowDownWideNarrow
  const orders = orderLabels(sort)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" />}
      >
        <Icon />
        {SORT_LABELS[sort]}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={sort}
            onValueChange={(value: ProblemSort) =>
              // Title reads naturally A → Z; everything else newest/hardest first.
              onChange(value, value === "title" ? "asc" : "desc")
            }
          >
            {PROBLEM_SORTS.map((s) => (
              <DropdownMenuRadioItem key={s} value={s}>
                {SORT_LABELS[s]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuRadioGroup
            value={order}
            onValueChange={(value: SortOrder) => onChange(sort, value)}
          >
            {(["desc", "asc"] as const).map((o) => (
              <DropdownMenuRadioItem key={o} value={o}>
                {orders[o]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
