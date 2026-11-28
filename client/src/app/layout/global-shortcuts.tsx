import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSidebar } from "@/components/ui/sidebar"
import { useShortcut } from "@/features/shortcuts/shortcut-context"
import { ShortcutsOverlay } from "@/features/shortcuts/shortcuts-overlay"
import { MAIN_NAV, SETTINGS_NAV, type NavItem } from "./nav-items"

const NAV_ITEMS = [...MAIN_NAV, SETTINGS_NAV]

function NavShortcut({ item }: { item: NavItem }) {
  const navigate = useNavigate()
  useShortcut(item.shortcutId, () => void navigate(item.to))
  return null
}

interface GlobalShortcutsProps {
  onPalette: () => void
  onNewProblem: () => void
}

/** Global + Navigation shortcuts and the `?` overlay. Must render inside SidebarProvider. */
export function GlobalShortcuts({ onPalette, onNewProblem }: GlobalShortcutsProps) {
  const { toggleSidebar } = useSidebar()
  const [helpOpen, setHelpOpen] = useState(false)

  useShortcut("global.palette", onPalette)
  useShortcut("global.new-problem", onNewProblem)
  useShortcut("global.toggle-sidebar", toggleSidebar)
  useShortcut("global.help", () => setHelpOpen(true))

  return (
    <>
      {NAV_ITEMS.map((item) => (
        <NavShortcut key={item.to} item={item} />
      ))}
      <ShortcutsOverlay open={helpOpen} onOpenChange={setHelpOpen} />
    </>
  )
}
