import {
  Columns3,
  Keyboard,
  LayoutDashboard,
  ListChecks,
  Settings,
  SquareCheckBig,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import type { ShortcutId } from "@/features/shortcuts/registry"

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  shortcutId: ShortcutId
  /** Match only the exact path (for "/"). */
  end?: boolean
}

export const MAIN_NAV: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, shortcutId: "nav.dashboard", end: true },
  { to: "/problems", label: "Problems", icon: ListChecks, shortcutId: "nav.problems" },
  { to: "/revision", label: "Revision", icon: Columns3, shortcutId: "nav.revision" },
  { to: "/contests", label: "Contests", icon: Trophy, shortcutId: "nav.contests" },
  { to: "/todos", label: "Todos", icon: SquareCheckBig, shortcutId: "nav.todos" },
  { to: "/shortcuts", label: "Shortcuts", icon: Keyboard, shortcutId: "nav.shortcuts" },
]

export const SETTINGS_NAV: NavItem = {
  to: "/settings",
  label: "Settings",
  icon: Settings,
  shortcutId: "nav.settings",
}

export function isNavActive(item: NavItem, pathname: string): boolean {
  if (item.end) return pathname === item.to
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}
