import { RotateCw, TriangleAlert } from "lucide-react"
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function describe(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error) return error.message
  return "An unexpected error occurred."
}

/** Router error boundary. `fullScreen` is used when the app shell itself failed. */
export function RouteError({ fullScreen = false }: { fullScreen?: boolean }) {
  const error = useRouteError()

  return (
    <div className={cn("grid place-items-center px-6", fullScreen ? "min-h-svh" : "py-16")}>
      <div role="alert" className="w-full max-w-md rounded-xl border bg-card p-8 text-center">
        <div className="mx-auto mb-4 grid size-11 place-items-center rounded-xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-5" />
        </div>
        <h1 className="text-base font-semibold">Something went wrong</h1>
        <p className="mt-1 text-muted-foreground">
          Your data is safe — this screen just failed to render.
        </p>
        <pre className="mt-4 max-h-32 overflow-auto rounded-lg bg-muted px-3 py-2 text-left text-xs whitespace-pre-wrap text-muted-foreground">
          {describe(error)}
        </pre>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RotateCw /> Reload
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link to="/" reloadDocument />}>
            Go to dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}
