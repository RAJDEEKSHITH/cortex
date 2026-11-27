import { ArrowLeft, Compass } from "lucide-react"
import { Link } from "react-router-dom"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <EmptyState
      className="mt-10"
      icon={Compass}
      title="Page not found"
      description="This page doesn't exist. It may have been moved, or the link is wrong."
      action={
        <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
          <ArrowLeft /> Back to dashboard
        </Button>
      }
    />
  )
}
