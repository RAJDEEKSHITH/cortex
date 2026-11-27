import { SquareCheckBig } from "lucide-react"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"

export function TodosPage() {
  useShortcutScope("todos")
  return (
    <>
      <PageHeader title="Todos" description="Small things to get done." />
      <ComingSoon icon={SquareCheckBig} title="Todos" step="5.3" />
    </>
  )
}
