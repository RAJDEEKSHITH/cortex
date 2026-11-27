import { FileText } from "lucide-react"
import { useParams } from "react-router-dom"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"

export function ProblemDetailPage() {
  useShortcutScope("problem-page")
  useShortcutScope("editor")
  const { id } = useParams()
  return (
    <>
      <PageHeader title={`Problem #${id ?? ""}`} description="Notes, solutions and history." />
      <ComingSoon icon={FileText} title="Problem page" step="4.1–4.4" />
    </>
  )
}
