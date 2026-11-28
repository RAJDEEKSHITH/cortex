import { createBrowserRouter, type RouteObject } from "react-router-dom"
import { ContestDetailSkeleton } from "@/features/contests/detail/contest-detail-skeleton"
import { ProblemDetailSkeleton } from "@/features/problems/detail/problem-detail-skeleton"
import { SessionSkeleton } from "@/features/revision/session/session-skeleton"
import { ContestsPage } from "@/pages/contests"
import { DashboardPage } from "@/pages/dashboard"
import { NotFoundPage } from "@/pages/not-found"
import { ProblemsPage } from "@/pages/problems"
import { RevisionPage } from "@/pages/revision"
import { SettingsPage } from "@/pages/settings"
import { ShortcutsPage } from "@/pages/shortcuts"
import { TodosPage } from "@/pages/todos"
import { AppShell } from "./layout/app-shell"
import type { RouteHandle } from "./route-handle"
import { RouteError } from "./route-error"

const page = (title: string): RouteHandle => ({ title })

// Dev-only token preview; the static DEV check lets Vite drop it from production builds.
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: "/_ui",
        lazy: () => import("@/pages/ui-preview").then((m) => ({ Component: m.UiPreviewPage })),
      },
    ]
  : []

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppShell,
    ErrorBoundary: () => <RouteError fullScreen />,
    children: [
      {
        // Pathless layer so a page error renders inside the shell (sidebar stays usable).
        ErrorBoundary: () => <RouteError />,
        children: [
          { index: true, Component: DashboardPage, handle: page("Dashboard") },
          { path: "problems", Component: ProblemsPage, handle: page("Problems") },
          {
            path: "problems/:id",
            // Lazy: the editor/markdown stack (CodeMirror, react-markdown, KaTeX) is only needed here.
            lazy: () =>
              import("@/pages/problem-detail").then((m) => ({ Component: m.ProblemDetailPage })),
            // Shown while that chunk loads on a direct visit / reload.
            HydrateFallback: ProblemDetailSkeleton,
            handle: page("Problem"),
          },
          { path: "revision", Component: RevisionPage, handle: page("Revision") },
          { path: "contests", Component: ContestsPage, handle: page("Contests") },
          {
            path: "contests/:id",
            // Lazy: the reflection notes use the same markdown stack as the problem page.
            lazy: () =>
              import("@/pages/contest-detail").then((m) => ({ Component: m.ContestDetailPage })),
            HydrateFallback: ContestDetailSkeleton,
            handle: page("Contest"),
          },
          { path: "todos", Component: TodosPage, handle: page("Todos") },
          { path: "shortcuts", Component: ShortcutsPage, handle: page("Shortcuts") },
          { path: "settings", Component: SettingsPage, handle: page("Settings") },
          { path: "*", Component: NotFoundPage, handle: page("Not found") },
        ],
      },
    ],
  },
  {
    path: "/revision/session",
    // Lazy for the same reason as the problem page (markdown stack for the revealed sections).
    lazy: () =>
      import("@/pages/revision-session").then((m) => ({ Component: m.RevisionSessionPage })),
    HydrateFallback: () => (
      <div className="mx-auto max-w-4xl px-6 py-22">
        <SessionSkeleton />
      </div>
    ),
    ErrorBoundary: () => <RouteError fullScreen />,
  },
  ...devRoutes,
])
