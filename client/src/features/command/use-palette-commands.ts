import {
  DatabaseBackup,
  Moon,
  Play,
  Plus,
  SquarePlus,
  Sun,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { MAIN_NAV, SETTINGS_NAV } from "@/app/layout/nav-items"
import { useOpenQuickAdd } from "@/features/problems/quick-add/quick-add-context"
import type { ShortcutId } from "@/features/shortcuts/registry"
import { downloadJsonBackup } from "@/features/settings/hooks/use-backup"
import { FOCUS_TODO_INPUT } from "@/features/todos/focus-request"
import { errorMessage } from "@/lib/api"
import { useTheme } from "@/lib/use-theme"

export interface PaletteCommand {
  /** cmdk item value — unique across the whole palette. */
  value: string
  label: string
  icon: LucideIcon
  keywords: readonly string[]
  shortcutId?: ShortcutId
  /**
   * Run only once the palette has finished closing: opening another dialog or focusing an input
   * while it is still open would lose focus to the palette's own focus restore.
   */
  afterClose?: boolean
  run: () => void
}

export function usePaletteCommands({ onNewContest }: { onNewContest: () => void }) {
  const navigate = useNavigate()
  const openQuickAdd = useOpenQuickAdd()
  const { resolvedTheme, setTheme } = useTheme()
  const nextTheme = resolvedTheme === "dark" ? "light" : "dark"

  const navigation: PaletteCommand[] = [...MAIN_NAV, SETTINGS_NAV].map((item) => ({
    value: `nav:${item.to}`,
    label: item.label,
    icon: item.icon,
    keywords: ["go", "page", item.to],
    shortcutId: item.shortcutId,
    run: () => void navigate(item.to),
  }))

  const actions: PaletteCommand[] = [
    {
      value: "action:new-problem",
      label: "New problem",
      icon: Plus,
      keywords: ["add", "log", "quick", "solved"],
      shortcutId: "global.new-problem",
      afterClose: true,
      run: () => openQuickAdd(),
    },
    {
      value: "action:new-contest",
      label: "New contest",
      icon: Trophy,
      keywords: ["add", "log", "rating", "rank"],
      afterClose: true,
      run: onNewContest,
    },
    {
      value: "action:add-todo",
      label: "Add todo",
      icon: SquarePlus,
      keywords: ["new", "task"],
      afterClose: true,
      run: () => void navigate("/todos", { state: FOCUS_TODO_INPUT }),
    },
    {
      value: "action:start-session",
      label: "Start revision session",
      icon: Play,
      keywords: ["revise", "review", "focus", "board"],
      run: () => void navigate("/revision/session"),
    },
    {
      value: "action:toggle-theme",
      label: `Switch to ${nextTheme} theme`,
      icon: nextTheme === "dark" ? Moon : Sun,
      keywords: ["toggle", "theme", "mode", "appearance", "light", "dark"],
      run: () => setTheme(nextTheme),
    },
    {
      value: "action:export-backup",
      label: "Export backup",
      icon: DatabaseBackup,
      keywords: ["download", "json", "data", "save"],
      run: () =>
        void downloadJsonBackup().then(
          (fileName) => toast.success(`Saved ${fileName}`),
          (error: unknown) =>
            toast.error("Couldn't export the backup", { description: errorMessage(error) })
        ),
    },
  ]

  return { navigation, actions }
}
