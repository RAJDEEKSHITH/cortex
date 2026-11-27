import type { UIMatch } from "react-router-dom"

export interface RouteHandle {
  title: string
}

function isRouteHandle(handle: unknown): handle is RouteHandle {
  return (
    typeof handle === "object" &&
    handle !== null &&
    "title" in handle &&
    typeof handle.title === "string"
  )
}

/** Title of the deepest matched route that declares one. */
export function titleFromMatches(matches: UIMatch[]): string | undefined {
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i]?.handle
    if (isRouteHandle(handle)) return handle.title
  }
  return undefined
}
