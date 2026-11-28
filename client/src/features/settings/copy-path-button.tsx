import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/common/hint"

/** Copies a folder path (to paste into Explorer / a terminal). */
export function CopyPathButton({ path }: { path: string }) {
  function copy() {
    navigator.clipboard.writeText(path).then(
      () => toast.success("Path copied"),
      () => toast.error("Couldn't copy — select the path instead")
    )
  }

  return (
    <Hint content="Copy path">
      <Button variant="ghost" size="icon-sm" aria-label="Copy path" onClick={copy}>
        <Copy />
      </Button>
    </Hint>
  )
}
