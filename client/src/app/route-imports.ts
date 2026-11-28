// One dynamic import per page, shared by the router (lazy routes) and the idle prefetch below.
export const PAGE_IMPORTS = {
  dashboard: () => import("@/pages/dashboard"),
  problems: () => import("@/pages/problems"),
  problemDetail: () => import("@/pages/problem-detail"),
  revision: () => import("@/pages/revision"),
  revisionSession: () => import("@/pages/revision-session"),
  contests: () => import("@/pages/contests"),
  contestDetail: () => import("@/pages/contest-detail"),
  todos: () => import("@/pages/todos"),
  shortcuts: () => import("@/pages/shortcuts"),
  settings: () => import("@/pages/settings"),
}

/**
 * Warm every page chunk once the browser is idle after the first render, so the first visit to
 * each page doesn't wait on a network round trip (the router holds the old page until it loads).
 */
export function prefetchPages() {
  const run = () => {
    for (const load of Object.values(PAGE_IMPORTS)) void load().catch(() => undefined)
  }
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 3000 })
  else setTimeout(run, 1500)
}
