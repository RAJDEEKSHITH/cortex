import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { EmptyState } from "./empty-state"

interface ComingSoonProps {
  icon: LucideIcon
  title: string
  step: string
  action?: ReactNode
}

// Placeholder body for routes whose feature is built in a later phase.
export function ComingSoon({ icon, title, step, action }: ComingSoonProps) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={<>This page is built in step {step}.</>}
      action={action}
    />
  )
}
