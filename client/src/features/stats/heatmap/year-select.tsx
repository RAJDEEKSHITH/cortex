import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const LAST_12 = "last"

interface YearSelectProps {
  /** Years with activity, newest first. */
  years: number[]
  /** null = last 12 months. */
  value: number | null
  onChange: (value: number | null) => void
}

/** "Last 12 months" + every year with activity. */
export function YearSelect({ years, value, onChange }: YearSelectProps) {
  const items = [
    { value: LAST_12, label: "Last 12 months" },
    ...years.map((y) => ({ value: String(y), label: String(y) })),
  ]
  return (
    <Select
      items={items}
      value={value === null ? LAST_12 : String(value)}
      onValueChange={(next) => onChange(next === null || next === LAST_12 ? null : Number(next))}
    >
      <SelectTrigger size="sm" aria-label="Heatmap year" className="min-w-36 tabular-nums">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className="tabular-nums">
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
