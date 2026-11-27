import type { ReactNode } from "react"
import { Flame, Plus, Trash2 } from "lucide-react"
import { APP_NAME, APP_TAGLINE } from "@cortex/shared"
import { LogoMark } from "@/components/common/logo-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/features/settings/theme-toggle"

// Dev-only design-token preview (IMPLEMENTATION.md 0.3). Mounted at /_ui only in `vite dev`.

const HEAT = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"]
const CHARTS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
const SURFACES = [
  { name: "background", className: "bg-background" },
  { name: "card", className: "bg-card" },
  { name: "popover", className: "bg-popover" },
  { name: "sidebar", className: "bg-sidebar" },
  { name: "muted", className: "bg-muted" },
  { name: "accent", className: "bg-accent" },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function UiPreviewPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-8 py-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LogoMark className="size-9" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME} UI preview</h1>
            <p className="text-muted-foreground">{APP_TAGLINE}</p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus /> New problem
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">
            <Trash2 /> Delete
          </Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-easy/15 text-easy">Easy</Badge>
          <Badge className="bg-medium/15 text-medium">Medium</Badge>
          <Badge className="bg-hard/15 text-hard">Hard</Badge>
          <Badge variant="outline" className="font-mono tabular-nums">
            1700
          </Badge>
          <Badge variant="secondary">LC</Badge>
          <Badge className="bg-primary/15 text-primary">Revising</Badge>
          <Badge className="bg-highlight/15 text-highlight">
            <Flame /> 12 day streak
          </Badge>
        </div>
      </Section>

      <Section title="Heatmap ramp (GitHub)">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          Less
          {HEAT.map((c) => (
            <span key={c} className={`size-[11px] rounded-[2px] ${c}`} />
          ))}
          More
          <span className="ml-4 size-[11px] rounded-[2px] bg-heat-2 outline outline-highlight" />
          today
        </div>
      </Section>

      <Section title="Surfaces, brand & charts">
        <div className="grid grid-cols-6 gap-2">
          {SURFACES.map((s) => (
            <div key={s.name} className={`h-14 rounded-lg border p-2 text-xs ${s.className}`}>
              {s.name}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-brand h-10 w-40 rounded-lg" />
          <span className="text-brand text-2xl font-semibold">Gradient text</span>
          <div className="ml-auto flex gap-1.5">
            {CHARTS.map((c) => (
              <span key={c} className={`size-6 rounded-md ${c}`} />
            ))}
          </div>
        </div>
      </Section>

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Two Sum</CardTitle>
            <CardDescription>Key insight: store complements in a hash map.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Badge variant="outline" className="font-mono">
              Time O(n)
            </Badge>
            <Badge variant="outline" className="font-mono">
              Space O(n)
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2">
            <Label htmlFor="ui-link">Link</Label>
            <Input id="ui-link" placeholder="https://leetcode.com/problems/two-sum/" />
            <Input aria-invalid placeholder="Invalid state" />
          </CardContent>
        </Card>
      </div>

      <Section title="Typography">
        <div className="space-y-1">
          <p className="text-2xl font-semibold">Page title 24/600</p>
          <p className="text-base font-semibold">Section title 16/600</p>
          <p>Body 14/400 — the quick brown fox jumps over the lazy dog.</p>
          <p className="text-[13px] text-muted-foreground">Small 13 muted</p>
          <p className="text-xs text-muted-foreground">Caption 12</p>
          <p className="text-3xl font-semibold tabular-nums">1,284</p>
          <p className="font-mono">O(n log n) · 1520D · Ctrl K</p>
        </div>
      </Section>
    </div>
  )
}
