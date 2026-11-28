interface EmptyValueProps {
  onClick: () => void
  children: string
}

/** "+ Add …" placeholder for an empty meta field; opens its editor. */
export function EmptyValue({ onClick, children }: EmptyValueProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      + {children}
    </button>
  )
}
