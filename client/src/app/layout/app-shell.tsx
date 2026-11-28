import { useCallback, useState, type CSSProperties } from "react"
import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { CommandPalette } from "@/features/command/command-palette"
import { QuickAddDialog } from "@/features/problems/quick-add-dialog"
import {
  QuickAddContext,
  type QuickAddPrefill,
} from "@/features/problems/quick-add/quick-add-context"
import { PREF_KEYS, readBoolPref, writePref } from "@/lib/ui-prefs"
import { AppSidebar } from "./app-sidebar"
import { GlobalShortcuts } from "./global-shortcuts"
import { Topbar } from "./topbar"

// 15rem (shadcn default 16rem): the nav labels and count pills fit with room to spare.
const SIDEBAR_SIZE = { "--sidebar-width": "15rem" } as CSSProperties

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => readBoolPref(PREF_KEYS.sidebarOpen, true))
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddPrefill, setQuickAddPrefill] = useState<QuickAddPrefill>({})

  const handleSidebarChange = useCallback((open: boolean) => {
    setSidebarOpen(open)
    writePref(PREF_KEYS.sidebarOpen, open)
  }, [])

  const openSearch = useCallback(() => setPaletteOpen(true), [])
  // mod+k also closes it (the shortcut is allowInInput, so it fires inside the palette too).
  const togglePalette = useCallback(() => setPaletteOpen((open) => !open), [])
  const openQuickAdd = useCallback((prefill: QuickAddPrefill = {}) => {
    setQuickAddPrefill(prefill)
    setQuickAddOpen(true)
  }, [])
  const openBlankQuickAdd = useCallback(() => openQuickAdd(), [openQuickAdd])

  return (
    <QuickAddContext value={openQuickAdd}>
      <SidebarProvider open={sidebarOpen} onOpenChange={handleSidebarChange} style={SIDEBAR_SIZE}>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <Topbar onSearch={openSearch} onNewProblem={openBlankQuickAdd} />
          <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </SidebarInset>
        <QuickAddDialog
          open={quickAddOpen}
          onOpenChange={setQuickAddOpen}
          prefill={quickAddPrefill}
        />
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        <GlobalShortcuts onPalette={togglePalette} onNewProblem={openBlankQuickAdd} />
      </SidebarProvider>
    </QuickAddContext>
  )
}
