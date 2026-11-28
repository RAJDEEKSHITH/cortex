import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { CommandDialog } from "@/components/ui/command"
import { ContestDialog } from "@/features/contests/form/contest-dialog"
import { PaletteBody } from "./palette-body"
import type { PaletteCommand } from "./use-palette-commands"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** `mod+k` — §9.15: problem search, recent problems, actions and pages. */
export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const [contestOpen, setContestOpen] = useState(false)
  const pending = useRef<(() => void) | null>(null)

  function run({ run: action, afterClose }: Pick<PaletteCommand, "run" | "afterClose">) {
    if (afterClose) pending.current = action
    else action()
    onOpenChange(false)
  }

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) return
          const action = pending.current
          pending.current = null
          action?.()
        }}
        title="Command palette"
        description="Search problems by title, notes or solutions, run an action or go to a page."
        className="top-[14svh] gap-0 p-0 sm:max-w-xl"
      >
        <PaletteBody onRun={run} onNewContest={() => setContestOpen(true)} />
      </CommandDialog>
      <ContestDialog
        open={contestOpen}
        onOpenChange={setContestOpen}
        onSaved={(contest) => {
          setContestOpen(false)
          toast.success(`Created ${contest.name}`)
          void navigate(`/contests/${contest.id}`)
        }}
      />
    </>
  )
}
