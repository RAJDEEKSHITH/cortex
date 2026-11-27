import { Trophy } from "lucide-react"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"

export function ContestsPage() {
  return (
    <>
      <PageHeader title="Contests" description="Ratings, ranks and your upsolve queue." />
      <ComingSoon icon={Trophy} title="Contests" step="6.1–6.2" />
    </>
  )
}
