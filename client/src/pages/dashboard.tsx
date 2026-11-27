import { LayoutDashboard } from "lucide-react"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"

export function DashboardPage() {
  useShortcutScope("dashboard")
  return (
    <>
      <PageHeader title="Dashboard" description="Your progress at a glance." />
      <ComingSoon icon={LayoutDashboard} title="Stats, heatmap and streaks" step="7.1–7.3" />
    </>
  )
}
