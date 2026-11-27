import { cn } from "@/lib/utils"

// Same glyph as public/favicon.svg, drawn with currentColor on the brand gradient.
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-brand grid size-7 shrink-0 place-items-center rounded-lg text-primary-foreground shadow-sm",
        className
      )}
    >
      <svg viewBox="0 0 32 32" className="size-[78%]">
        <path
          d="M21.36 11.5A7 7 0 1 0 21.36 20.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="22.2" cy="16" r="2" fill="currentColor" />
      </svg>
    </span>
  )
}
