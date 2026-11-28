import { useState, type ReactNode } from "react"
import { Search } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

export interface CheckOption<V extends string> {
  value: V
  label: ReactNode
  /** Text matched by the search box (defaults to the value). */
  searchText?: string
  aside?: ReactNode
}

interface CheckListProps<V extends string> {
  options: readonly CheckOption<V>[]
  value: readonly V[]
  onChange: (value: V[]) => void
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
}

/** Multi-select list of checkboxes for filter popovers (OR within the filter). */
export function CheckList<V extends string>({
  options,
  value,
  onChange,
  searchable = false,
  searchPlaceholder = "Search…",
  emptyText = "Nothing here",
}: CheckListProps<V>) {
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const shown = q
    ? options.filter((o) => (o.searchText ?? o.value).toLowerCase().includes(q))
    : options

  function toggle(v: V, checked: boolean) {
    onChange(checked ? [...value, v] : value.filter((x) => x !== v))
  }

  return (
    <div className="flex flex-col gap-1">
      {searchable && (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-md bg-muted/60 pr-2 pl-7 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>
      )}
      <div className="max-h-72 overflow-y-auto">
        {shown.length === 0 && (
          <p className="px-2 py-3 text-center text-xs text-muted-foreground">{emptyText}</p>
        )}
        {shown.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] hover:bg-muted"
          >
            <Checkbox
              checked={value.includes(option.value)}
              onCheckedChange={(checked) => toggle(option.value, checked)}
            />
            <span className="flex min-w-0 flex-1 items-center gap-2 truncate">{option.label}</span>
            {option.aside && (
              <span className="text-xs text-muted-foreground tabular-nums">{option.aside}</span>
            )}
          </label>
        ))}
      </div>
    </div>
  )
}
