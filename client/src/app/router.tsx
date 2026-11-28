import { createBrowserRouter } from "react-router-dom"
import { ContestDetailSkeleton } from "@/features/contests/detail/contest-detail-skeleton"
import { ProblemDetailSkeleton } from "@/features/problems/detail/problem-detail-skeleton"
import { SessionSkeleton } from "@/features/revision/session/session-skeleton"
import { NotFoundPage } from "@/pages/not-found"
import { AppShell } from "./layout/app-shell"
import type { RouteHandle } from "./route-handle"
import { RouteError } from "./route-error"
import { PAGE_IMPORTS } from "./route-imports"

const page = (title: string): RouteHandle => ({ title })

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
            handle: page("Dashboard"),
          },
          {
            path: "problems",
            lazy: () => PAGE_IMPORTS.problems().then((m) => ({ Component: m.ProblemsPage })),
            handle: page("Problems"),
          },
          {
            path: "problems/:id",
            lazy: () =>
              PAGE_IMPORTS.problemDetail().then((m) => ({ Component: m.ProblemDetailPage })),
            // The editor/markdown stack is the heaviest chunk, so it gets the page-shaped skeleton.
            HydrateFallback: ProblemDetailSkeleton,
            handle: page("Problem"),
          },
          {
            path: "revision",
            lazy: () => PAGE_IMPORTS.revision().then((m) => ({ Component: m.RevisionPage })),
            handle: page("Revision"),
          },
          {
            path: "contests",
            lazy: () => PAGE_IMPORTS.contests().then((m) => ({ Component: m.ContestsPage })),
            handle: page("Contests"),
          },
          {
            path: "contests/:id",
            lazy: () =>
              PAGE_IMPORTS.contestDetail().then((m) => ({ Component: m.ContestDetailPage })),
            HydrateFallback: ContestDetailSkeleton,
            handle: page("Contest"),
          },
          {
            path: "todos",
            lazy: () => PAGE_IMPORTS.todos().then((m) => ({ Component: m.TodosPage })),
            handle: page("Todos"),
          },
          {
            path: "shortcuts",
            lazy: () => PAGE_IMPORTS.shortcuts().then((m) => ({ Component: m.ShortcutsPage })),
            handle: page("Shortcuts"),
          },
          {
            path: "settings",
            lazy: () => PAGE_IMPORTS.settings().then((m) => ({ Component: m.SettingsPage })),
            handle: page("Settings"),
          },
          { path: "*", Component: NotFoundPage, handle: page("Not found") },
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
