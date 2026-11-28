import type { ReactNode } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { isProblemTab, type ProblemTab } from "./problem-tab"

interface TabDef {
  value: ProblemTab
  label: string
  count?: number
  shortcut: ShortcutId
  content: ReactNode
}

interface ProblemTabsProps {
  tab: ProblemTab
  onTabChange: (tab: ProblemTab) => void
  tabs: TabDef[]
}

/** Notes · Solutions (N) · History (N). */
export function ProblemTabs({ tab, onTabChange, tabs }: ProblemTabsProps) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value: unknown) => {
        if (isProblemTab(value)) onTabChange(value)
      }}
      className="gap-4"
    >
      <TabsList variant="line" className="w-full justify-start gap-4 border-b px-0 pb-1">
        {tabs.map((t) => (
          <Tooltip key={t.value}>
            <TooltipTrigger
              render={
                <TabsTrigger value={t.value} className="flex-none gap-1.5 px-1 text-[13px]" />
              }
            >
              {t.label}
              {t.count !== undefined && (
                <span className="rounded bg-muted px-1 text-[11px] text-muted-foreground tabular-nums">
                  {t.count}
                </span>
              )}
            </TooltipTrigger>
            <TooltipContent>
              {t.label} <ShortcutKbd id={t.shortcut} />
            </TooltipContent>
          </Tooltip>
        ))}
      </TabsList>
      {tabs.map((t) => (
        // Kept mounted: editors keep their state (and undo history) across tab switches.
        <TabsContent key={t.value} value={t.value} keepMounted>
          {t.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
