import { useCallback, useState } from "react"
import { Outlet } from "react-router-dom"
import { toast } from "sonner"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { QuickAddDialog } from "@/features/problems/quick-add-dialog"
import {
  QuickAddContext,
  type QuickAddPrefill,
} from "@/features/problems/quick-add/quick-add-context"
import { PREF_KEYS, readBoolPref, writePref } from "@/lib/ui-prefs"
import { AppSidebar } from "./app-sidebar"
import { GlobalShortcuts } from "./global-shortcuts"
import { Topbar } from "./topbar"

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => readBoolPref(PREF_KEYS.sidebarOpen, true))
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddPrefill, setQuickAddPrefill] = useState<QuickAddPrefill>({})

  const handleSidebarChange = useCallback((open: boolean) => {
    setSidebarOpen(open)
    writePref(PREF_KEYS.sidebarOpen, open)
  }, [])

  const openSearch = useCallback(() => {
    toast("Command palette arrives in step 8.2")
  }, [])
  const openQuickAdd = useCallback((prefill: QuickAddPrefill = {}) => {
    setQuickAddPrefill(prefill)
    setQuickAddOpen(true)
  }, [])
  const openBlankQuickAdd = useCallback(() => openQuickAdd(), [openQuickAdd])

  return (
    <QuickAddContext value={openQuickAdd}>
      <SidebarProvider open={sidebarOpen} onOpenChange={handleSidebarChange}>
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
        <GlobalShortcuts onSearch={openSearch} onNewProblem={openBlankQuickAdd} />
      </SidebarProvider>
    </QuickAddContext>
  )
}
