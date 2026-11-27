import { Trophy } from "lucide-react"
import { useParams } from "react-router-dom"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"

export function ContestDetailPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title={`Contest #${id ?? ""}`} />
      <ComingSoon icon={Trophy} title="Contest detail" step="6.1" />
    </>
  )
}
