import { createBrowserRouter } from "react-router-dom"
import { ContestDetailSkeleton } from "@/features/contests/detail/contest-detail-skeleton"
import { ProblemDetailSkeleton } from "@/features/problems/detail/problem-detail-skeleton"
import { SessionSkeleton } from "@/features/revision/session/session-skeleton"
import { NotFoundPage } from "@/pages/not-found"
import { AppShell } from "./layout/app-shell"
import { RouteError } from "./route-error"
import { PAGE_IMPORTS } from "./route-imports"

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppShell,
    ErrorBoundary: () => <RouteError fullScreen />,
    children: [
      {
        // Pathless layer so a page error renders inside the shell (sidebar stays usable).
        ErrorBoundary: () => <RouteError />,
        // Every page is a lazy chunk. While one loads on a direct visit / reload, the shell renders
        // with an empty outlet (a few ms on localhost); the page then shows its own loading state.
        HydrateFallback: () => null,
        children: [
          {
            index: true,
            lazy: () => PAGE_IMPORTS.dashboard().then((m) => ({ Component: m.DashboardPage })),
          },
          {
            path: "problems",
            lazy: () => PAGE_IMPORTS.problems().then((m) => ({ Component: m.ProblemsPage })),
          },
          {
            path: "problems/:id",
            lazy: () =>
              PAGE_IMPORTS.problemDetail().then((m) => ({ Component: m.ProblemDetailPage })),
            // The editor/markdown stack is the heaviest chunk, so it gets the page-shaped skeleton.
            HydrateFallback: ProblemDetailSkeleton,
          },
          {
            path: "revision",
            lazy: () => PAGE_IMPORTS.revision().then((m) => ({ Component: m.RevisionPage })),
          },
          {
            path: "contests",
            lazy: () => PAGE_IMPORTS.contests().then((m) => ({ Component: m.ContestsPage })),
          },
          {
            path: "contests/:id",
            lazy: () =>
              PAGE_IMPORTS.contestDetail().then((m) => ({ Component: m.ContestDetailPage })),
            HydrateFallback: ContestDetailSkeleton,
          },
          {
            path: "todos",
            lazy: () => PAGE_IMPORTS.todos().then((m) => ({ Component: m.TodosPage })),
          },
          {
            path: "shortcuts",
            lazy: () => PAGE_IMPORTS.shortcuts().then((m) => ({ Component: m.ShortcutsPage })),
          },
          {
            path: "settings",
            lazy: () => PAGE_IMPORTS.settings().then((m) => ({ Component: m.SettingsPage })),
          },
          { path: "*", Component: NotFoundPage },
        ],
      },
    ],
  },
  {
    path: "/revision/session",
    lazy: () => PAGE_IMPORTS.revisionSession().then((m) => ({ Component: m.RevisionSessionPage })),
    HydrateFallback: () => (
      <div className="mx-auto max-w-4xl px-6 py-22">
        <SessionSkeleton />
      </div>
    ),
    ErrorBoundary: () => <RouteError fullScreen />,
  },
])
