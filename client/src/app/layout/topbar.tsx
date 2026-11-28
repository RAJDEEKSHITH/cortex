import { Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ThemeToggle } from "@/features/settings/theme-toggle"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"

interface TopbarProps {
  onSearch: () => void
  onNewProblem: () => void
}

export function Topbar({ onSearch, onNewProblem }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <Tooltip>
        <TooltipTrigger
          render={<SidebarTrigger className="text-muted-foreground" aria-label="Toggle sidebar" />}
        />
        <TooltipContent side="bottom">
          Toggle sidebar <ShortcutKbd id="global.toggle-sidebar" />
        </TooltipContent>
      </Tooltip>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onSearch}
          className="w-44 justify-start gap-2 px-2.5 font-normal text-muted-foreground lg:w-64"
        >
          <Search />
          <span className="flex-1 text-left">Search…</span>
          <ShortcutKbd id="global.palette" />
        </Button>
        <Button
          onClick={onNewProblem}
          className="gap-2 transition-[background-color,box-shadow] duration-200 hover:shadow-md hover:shadow-primary/30"
        >
          <Plus />
          New problem
          <ShortcutKbd id="global.new-problem" tone="inverse" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  )
}
