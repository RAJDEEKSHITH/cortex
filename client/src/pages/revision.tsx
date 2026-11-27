import { Columns3, Play } from "lucide-react"
import { Link } from "react-router-dom"
import { ComingSoon } from "@/components/common/coming-soon"
import { PageHeader } from "@/components/common/page-header"
import { Button } from "@/components/ui/button"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"

export function RevisionPage() {
  useShortcutScope("revision-board")
  return (
    <>
      <PageHeader
        title="Revision"
        description="To Revise → Revising → Confident."
        actions={
          <Button variant="outline" nativeButton={false} render={<Link to="/revision/session" />}>
            <Play /> Start session
          </Button>
        }
      />
      <ComingSoon icon={Columns3} title="Revision board" step="5.1" />
    </>
  )
}
