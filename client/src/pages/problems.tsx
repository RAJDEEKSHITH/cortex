import { ListChecks } from "lucide-react"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"

export function ProblemsPage() {
  useShortcutScope("problems-list")
  return (
    <>
      <PageHeader
        title="Problems"
        description="Everything you've solved, searchable and filterable."
      />
      <ComingSoon icon={ListChecks} title="Problems list" step="3.3" />
    </>
  )
}
