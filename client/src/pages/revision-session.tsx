import { Brain, X } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { ComingSoon } from "@/components/common/coming-soon"
import { Button } from "@/components/ui/button"
import { useShortcut, useShortcutScope } from "@/features/shortcuts/shortcut-context"

// Focus mode: rendered outside the app shell (no sidebar / top bar).
export function RevisionSessionPage() {
  const navigate = useNavigate()
  useShortcutScope("revision-session")
  useShortcut("global.escape", () => void navigate("/revision"))
  return (
    <div className="grid min-h-svh place-items-center bg-background px-6">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Revision session</h1>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/revision" />}>
            <X /> Exit
          </Button>
        </div>
        <ComingSoon icon={Brain} title="Focus mode" step="5.2" />
      </div>
    </div>
  )
}
