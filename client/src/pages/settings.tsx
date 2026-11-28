import { PageHeader } from "@/components/common/page-header"
import { AboutCard } from "@/features/settings/about-card"
import { AppearanceCard } from "@/features/settings/appearance-card"
import { BackupsCard } from "@/features/settings/backups-card"
import { DataCard } from "@/features/settings/data-card"

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Theme, backups and your data." />
      <div className="space-y-6">
        <AppearanceCard />
        <DataCard />
        <BackupsCard />
        <AboutCard />
      </div>
    </div>
  )
}
