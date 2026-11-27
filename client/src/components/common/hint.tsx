import type { ReactElement, ReactNode } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface HintProps {
  content: ReactNode
  /** The trigger element (rendered as-is, gains the tooltip behavior). */
  children: ReactElement
  side?: "top" | "bottom" | "left" | "right"
}

/** Small tooltip for badges, icons and dates. */
export function Hint({ content, children, side = "top" }: HintProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{content}</TooltipContent>
    </Tooltip>
  )
}
