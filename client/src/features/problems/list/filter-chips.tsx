import { X } from "lucide-react"
import {
  DIFFICULTY_LABEL_NAMES,
  isPatternId,
  PATTERN_CATEGORY_BY_ID,
  parseDateStr,
  PATTERNS,
  PLATFORM_BY_ID,
  SOURCE_LABELS,
  WINDOW_LABELS,
  type PatternCategoryId,
} from "@cortex/shared"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { useContests } from "@/features/contests/hooks/use-contests"
import type { ProblemListFilters } from "@/lib/query-keys"
import { DATE_FIELD_LABELS, matchingPreset } from "./date-presets"
import { outcomeFilterLabel, revisionLabel } from "./filter-options"

interface Chip {
  key: string
  label: string
  remove: ProblemListFilters
}

function without<T>(list: readonly T[] | undefined, value: T): T[] | undefined {
  const next = (list ?? []).filter((v) => v !== value)
  return next.length > 0 ? next : undefined
}

function patternLabel(id: string): string {
  if (isPatternId(id)) {
    const p = PATTERNS[id]
    return `${PATTERN_CATEGORY_BY_ID[p.categoryId].name} · ${p.name}`
  }
  return `${PATTERN_CATEGORY_BY_ID[id as PatternCategoryId].name} (all)`
}

function ratingLabel(min?: number, max?: number): string {
  if (min !== undefined && max !== undefined) return `Rating ${min}–${max}`
  return min !== undefined ? `Rating ≥ ${min}` : `Rating ≤ ${max ?? ""}`
}

function dateLabel(f: ProblemListFilters): string {
  const field = DATE_FIELD_LABELS[f.dateField ?? "solved"]
  const preset = matchingPreset(f.from, f.to)
  if (preset) return `${field}: ${WINDOW_LABELS[preset]}`
  const day = (d: string) => format(parseDateStr(d), "MMM d")
  if (f.from && f.to)
    return `${field}: ${f.from === f.to ? day(f.from) : `${day(f.from)} – ${day(f.to)}`}`
  return f.from ? `${field}: since ${day(f.from)}` : `${field}: until ${day(f.to ?? "")}`
}

function buildChips(f: ProblemListFilters, contestName: (id: number) => string): Chip[] {
  const chips: Chip[] = []
  if (f.q) chips.push({ key: "q", label: `“${f.q}”`, remove: { q: undefined } })
  for (const p of f.platform ?? [])
    chips.push({
      key: `platform:${p}`,
      label: PLATFORM_BY_ID[p].name,
      remove: { platform: without(f.platform, p) },
    })
  for (const d of f.difficulty ?? [])
    chips.push({
      key: `difficulty:${d}`,
      label: DIFFICULTY_LABEL_NAMES[d],
      remove: { difficulty: without(f.difficulty, d) },
    })
  if (f.ratingMin !== undefined || f.ratingMax !== undefined)
    chips.push({
      key: "rating",
      label: ratingLabel(f.ratingMin, f.ratingMax),
      remove: { ratingMin: undefined, ratingMax: undefined },
    })
  for (const p of f.pattern ?? [])
    chips.push({
      key: `pattern:${p}`,
      label: patternLabel(p),
      remove: { pattern: without(f.pattern, p) },
    })
  for (const t of f.tag ?? [])
    chips.push({ key: `tag:${t}`, label: `#${t}`, remove: { tag: without(f.tag, t) } })
  for (const r of f.revision ?? [])
    chips.push({
      key: `revision:${r}`,
      label: revisionLabel(r),
      remove: { revision: without(f.revision, r) },
    })
  if (f.source)
    chips.push({ key: "source", label: SOURCE_LABELS[f.source], remove: { source: undefined } })
  if (f.contestId !== undefined)
    chips.push({
      key: "contest",
      label: contestName(f.contestId),
      remove: { contestId: undefined },
    })
  for (const o of f.outcome ?? [])
    chips.push({
      key: `outcome:${o}`,
      label: outcomeFilterLabel(o),
      remove: { outcome: without(f.outcome, o) },
    })
  if (f.starred) chips.push({ key: "starred", label: "Starred", remove: { starred: undefined } })
  if (f.from || f.to)
    chips.push({
      key: "date",
      label: dateLabel(f),
      remove: { from: undefined, to: undefined, dateField: undefined },
    })
  return chips
}

interface FilterChipsProps {
  filters: ProblemListFilters
  setFilters: (patch: ProblemListFilters) => void
  onClear: () => void
}

/** Active filters as removable chips + "Clear all". */
export function FilterChips({ filters, setFilters, onClear }: FilterChipsProps) {
  const contests = useContests()
  const contestName = (id: number) =>
    contests.data?.find((c) => c.id === id)?.name ?? `Contest #${id}`
  const chips = buildChips(filters, contestName)
  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5 motion-safe:animate-in motion-safe:fade-in-0">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex h-6 max-w-72 items-center gap-1 rounded-full bg-primary/8 pr-1 pl-2.5 text-xs text-foreground ring-1 ring-primary/20"
        >
          <span className="truncate">{chip.label}</span>
          <button
            type="button"
            aria-label={`Remove filter ${chip.label}`}
            onClick={() => setFilters(chip.remove)}
            className="grid size-4 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/15 hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="xs" className="text-muted-foreground" onClick={onClear}>
        Clear all
      </Button>
    </div>
  )
}
