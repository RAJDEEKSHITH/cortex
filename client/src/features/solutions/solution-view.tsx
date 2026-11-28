import { Ellipsis, Pencil, Trash2 } from "lucide-react"
import type { Solution } from "@cortex/shared"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MarkdownViewer } from "@/features/markdown/markdown-viewer"
import { ComplexityBadge } from "./complexity-badge"

interface SolutionViewProps {
  solution: Solution
  onEdit: () => void
  onDelete: () => void
}

/** Read mode: name, Time / Space badges, rendered write-up with copyable code. */
export function SolutionView({ solution, onEdit, onDelete }: SolutionViewProps) {
  return (
    <article className="rounded-xl border bg-card">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-5 py-3">
        <h3 className="min-w-0 flex-1 truncate text-base font-semibold">{solution.title}</h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <ComplexityBadge kind="Time" value={solution.timeComplexity} />
          <ComplexityBadge kind="Space" value={solution.spaceComplexity} />
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Pencil /> Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label="Solution actions" />}
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil /> Rename / edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 /> Delete…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <div className="px-5 py-4">
        {solution.bodyMd.trim() === "" ? (
          <button
            type="button"
            onClick={onEdit}
            className="w-full rounded-lg border border-dashed px-4 py-8 text-center text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            No write-up yet — click to explain the idea and paste the code.
          </button>
        ) : (
          <MarkdownViewer source={solution.bodyMd} />
        )}
      </div>
    </article>
  )
}
