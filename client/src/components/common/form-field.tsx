import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface FormFieldProps {
  label: ReactNode
  /** Id of the control the label points at. */
  htmlFor?: string
  error?: string
  /** Right side of the label row (hints, toggles). */
  aside?: ReactNode
  children: ReactNode
  className?: string
}

/** Label + control + inline error, the one layout every form uses. */
export function FormField({ label, htmlFor, error, aside, children, className }: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex min-h-5 items-center justify-between gap-2">
        <Label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
          {label}
        </Label>
        {aside}
      </div>
      {children}
      {error && (
        <p
          role="alert"
          className="text-xs text-destructive motion-safe:animate-in motion-safe:fade-in-0"
        >
          {error}
        </p>
      )}
    </div>
  )
}
