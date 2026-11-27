# PROGRESS.md — Cortex

> Living status file. Update after **every** step (see CLAUDE.md §1).

## Status

- **Current phase:** 1 — Shared domain & database
- **Next step:** **1.1 Shared constants, schemas, utils**
- **Last updated:** 2026-11-27 (Phase 0 done)

## Checklist

### Phase 0 — Workspace & foundation
- [x] 0.1 Workspace wiring (root scripts, pnpm-workspace, @cortex/* names, shared package, git, prettier)
- [x] 0.2 Dependencies & dev loop (TanStack Query, Drizzle, better-sqlite3, tsx, vitest, Vite proxy, /api/health)
- [x] 0.3 Theme & typography (Midnight Indigo tokens, GitHub heat colors, Geist, ThemeProvider, no flash)
- [x] 0.4 App shell & routing (sidebar, top bar, all routes, providers, error boundary, 404)
- [x] 0.5 Shortcut system (registry, provider, sequences, `?` overlay, /shortcuts page)

### Phase 1 — Shared domain & database
- [ ] 1.1 Shared constants, schemas, utils (+ tests: url-detect, dates)
- [ ] 1.2 Drizzle schema & migrations (+ db scripts, auto-migrate on start)
- [ ] 1.3 Seed data

### Phase 2 — API
- [ ] 2.1 Server structure (validate, errors, logger)
- [ ] 2.2 Problems API (+ tags, check-url)
- [ ] 2.3 Solutions & attempts API (+ derived fields)
- [ ] 2.4 Revision, contests, todos API (+ positions tests)
- [ ] 2.5 Stats API (+ stats tests)

### Phase 3 — Client data layer & problems
- [ ] 3.1 Data layer (api.ts, query keys, hooks, badges)
- [ ] 3.2 Quick add dialog
- [ ] 3.3 Problems list page

### Phase 4 — Problem page
- [ ] 4.1 Layout & metadata
- [ ] 4.2 Markdown editor & viewer
- [ ] 4.3 Solutions
- [ ] 4.4 Attempts & history

### Phase 5 — Revision & todos
- [ ] 5.1 Revision board (dnd-kit, optimistic)
- [ ] 5.2 Revision session (focus mode)
- [ ] 5.3 Todos

### Phase 6 — Contests
- [ ] 6.1 Contests list & detail (+ upsolve queue)
- [ ] 6.2 Rating chart

### Phase 7 — Dashboard
- [ ] 7.1 Header & stat cards
- [ ] 7.2 Heatmap (GitHub-exact)
- [ ] 7.3 Breakdowns & lists

### Phase 8 — Power features & data safety
- [ ] 8.1 Full-text search (FTS5)
- [ ] 8.2 Command palette
- [ ] 8.3 Backups & export/import + Settings
- [ ] 8.4 Polish pass

### Phase 9 — Docker (optional)
- [ ] 9.1 Dockerfile + compose + prod start

---

## Decisions log

Newest at the bottom. Format: `YYYY-MM-DD — decision — reason`.

- 2026-11-27 — Name **Cortex**, tagline "Your second brain for CP & DSA" — modern, short, logo-friendly.
- 2026-11-27 — pnpm workspaces: `client`, `server`, `shared` (no Turborepo/Nx) — one install, shared types/constants without drift.
- 2026-11-27 — `shared` consumed as TS source (no build step) — Vite and tsx compile it directly.
- 2026-11-27 — SQLite + better-sqlite3 + Drizzle; all data (incl. markdown notes) in the DB; JSON backup + Markdown export for portability — single-user localhost, one file to back up, FTS5 search.
- 2026-11-27 — Express 5 + tsx; no auth, **no cookie-parser** — single user on localhost.
- 2026-11-27 — Vite proxy for `/api` instead of relying on CORS — one origin in the browser.
- 2026-11-27 — Native `fetch` wrapper, **no axios** — TanStack Query covers retries/caching; one dependency fewer.
- 2026-11-27 — TanStack Query for server state; filters in URL params; no global state library.
- 2026-11-27 — shadcn/ui on **Base UI** (Nova preset: Lucide + Geist) — shadcn's default for new projects; use `render` prop, not `asChild`.
- 2026-11-27 — **Tailwind-only motion**, no Framer Motion — enough for transitions; dnd-kit animates drags.
- 2026-11-27 — Palette **Midnight Indigo** (indigo → violet gradient, cyan highlight), light + dark + system; heatmap uses **GitHub's exact green ramp**.
- 2026-11-27 — Difficulty supports both labels (Easy/Medium/Hard) and numeric ratings, per platform kind.
- 2026-11-27 — Patterns: fixed two-level list (category → pattern) in `shared` + free-form tags.
- 2026-11-27 — History is an **attempt event log** (solve / revision / resolve) with outcome (alone / hint / editorial / failed), time taken, mistakes — all stats derive from it.
- 2026-11-27 — **No confidence score**; revision is **manual** (board columns To Revise → Revising → Confident); no automatic scheduling.
- 2026-11-27 — Mistakes: fixed categories + free text per attempt; dashboard shows top recurring mistakes.
- 2026-11-27 — Contests: separate page (rating chart, upsolve queue); contest problems are normal problems linked to a contest; dashboard has source toggle All / Practice / Contest.
- 2026-11-27 — Keyboard-first: own small shortcut registry (no hotkey lib), searchable /shortcuts page, `?` overlay, cmdk palette.
- 2026-11-27 — Optimistic updates only for board moves, todo toggle/reorder, star, revision status.
- 2026-11-27 — Tests kept small: shared utils + server stats/positions only; typecheck + lint + build every step.
- 2026-11-27 — Day-level dates stored as local `YYYY-MM-DD` strings (avoid UTC/IST off-by-one).
- 2026-11-27 — TypeScript pinned to `~6.0.3` in every package (server had 7.0.2) — `typescript-eslint` 8.72 supports only TS `<6.1`; one version avoids drift.
- 2026-11-27 — Root `tsconfig.base.json` holds the shared strict options (`strict`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `noEmit`…), extended by client/server/shared — shared source is type-checked by all three, so they must agree. `exactOptionalPropertyTypes` deliberately off (friction with zod/Drizzle inferred types).
- 2026-11-27 — `@types/node` `^24` everywhere — matches the installed Node 24 runtime.
- 2026-11-27 — Native builds allowed via `allowBuilds` in root `pnpm-workspace.yaml` (format pnpm 12 itself wrote) for `esbuild` + `better-sqlite3`.
- 2026-11-27 — Prettier: no semicolons, double quotes, `es5` trailing commas, width 100 — matches shadcn-generated code so regenerated components stay stable; `*.md` ignored so docs aren't reflowed.
- 2026-11-27 — ESLint `react-refresh/only-export-components` off for `src/components/ui/**` only — shadcn files export variants next to components.
- 2026-11-27 — `cors` kept (user-installed) but restricted to `http://localhost:5173`; the Vite proxy is the primary path.
- 2026-11-27 — `client/src/lib/api.ts` (full §9.17 fetch wrapper + `ApiError`) and `features/settings/hooks/use-health.ts` written in 0.2 rather than 3.1 — the health check needed them and they are the real implementations, not throwaway code.
- 2026-11-27 — Health response type lives in `shared/src/schemas/health.ts` (zod) — API types are never duplicated in client/server.
- 2026-11-27 — Server `db:*` scripts are explicit "implemented in step 1.x" placeholders that exit 1; `test` uses `vitest run --passWithNoTests` so `pnpm test` is green before tests exist.
- 2026-11-27 — Theme context/hook in `lib/use-theme.ts`, provider in `lib/theme.tsx` — react-refresh lint requires component files to export only components.
- 2026-11-27 — Sidebar shadcn tokens not in §4.2 chosen to fit: `--sidebar-accent` light `#E5E7EE` / dark `#181B25` (hover on the sidebar surface), dark `--sidebar-border` `#1C1F2B` (subtler than `--border` against the darker sidebar).
- 2026-11-27 — Pre-paint script also sets `color-scheme`, so the browser canvas is dark before CSS loads (no flash even in dev, where Vite injects CSS via JS) without defining a color outside `index.css`.
- 2026-11-27 — `/_ui` token preview kept as a **dev-only** lazy route (`import.meta.env.DEV`), not in production bundles — handy for checking tokens in later phases.
- 2026-11-27 — Rewrote shadcn's generated `hooks/use-mobile.ts` with `useSyncExternalStore` — the generated version fails `react-hooks/set-state-in-effect` lint.
- 2026-11-27 — Removed the cookie write and the raw `ctrl+b` `keydown` listener from generated `components/ui/sidebar.tsx`; `AppShell` controls `open` and persists it in `localStorage["cortex-sidebar-open"]`, and `mod+b` goes through the shortcut registry (CLAUDE.md: no raw keydown listeners, localStorage for UI prefs).
- 2026-11-27 — shadcn `sonner` uses our `useTheme().resolvedTheme`; `next-themes` (pulled in by shadcn) removed — one theme system.
- 2026-11-27 — `/revision/session` is a top-level route outside `AppShell` (focus mode = no sidebar/top bar). Two error boundaries: shell-level (full screen) and a pathless page-level layer so a page crash keeps the sidebar usable.
- 2026-11-27 — Page titles in the top bar come from route `handle: { title }` (`app/route-handle.ts`).
- 2026-11-27 — Common `Kbd` wraps shadcn `kbd` (`components/ui/kbd.tsx`) — tooltip styles already target `data-slot=kbd`; key labels/OS detection in `lib/keys.ts`.
- 2026-11-27 — React Query devtools button bottom-right (bottom-left covered the sidebar's Settings item); dev only, absent from prod bundle.
- 2026-11-27 — Shortcut engine: handler registration is what makes a shortcut live (a page's handler exists only while it is mounted); `useShortcutScope(scope)` declares the page scope for the `?` overlay. Same combo bound twice → latest registration wins. Dialog mode detected from the DOM (`[role=dialog][data-open]`, Base UI) so every dialog is covered without opting in; in dialog mode `escape` is left to the dialog. Focused menus/listboxes/comboboxes count as "typing" so arrow/letter keys stay with them.
- 2026-11-27 — Registry adds two entries implied by the spec but missing from the §10 table: `session.open-link` (`o`, §9.10) and `todos.link-problem` (`mod+l`, §9.12). `mod+k` is `allowInInput` (palette reachable while typing; also stops the browser's own Ctrl+K).
- 2026-11-27 — Every visible hint renders via `ShortcutKbd id=…` from the registry (top bar, sidebar tooltips, shortcuts page) so hints can't drift from bindings.
- 2026-11-27 — `features/shortcuts/registry.ts` `SHORTCUTS` array is `// prettier-ignore` — one entry per line reads as a table.

## Session log

Newest at the bottom. Each entry: date · steps · summary · files · **how to verify in the UI** · notes.

- 2026-11-27 · planning · Product spec, rules and plan written (CLAUDE.md, IMPLEMENTATION.md, PROGRESS.md). User has scaffolded client (Vite React TS, Tailwind v4, shadcn Base UI/Nova, react-router-dom), server (Express + TS, cors, zod) and shared (`pnpm init`). TanStack Query not yet installed. · Verify: n/a.

- 2026-11-27 · 0.1 · Workspace wired: root `package.json` (scripts per spec §3, `packageManager pnpm@12.23.0`, prettier), root `pnpm-workspace.yaml`, packages renamed `@cortex/*`, `shared` set up as TS-source package (zod, date-fns, `APP_NAME` test constant), client & server depend on `@cortex/shared`, `tsconfig.base.json`, client tsconfig made `strict`, server tsconfig fixed (ESNext/Bundler, no rootDir/emit), one root `.gitignore`, `.prettierrc`/`.prettierignore`. Removed per-package lockfiles, `server/pnpm-workspace.yaml`, `client/.gitignore`, Vite template README/assets/App. · Files: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.prettierrc`, `.prettierignore`, `client/{package.json,tsconfig.app.json,tsconfig.node.json,eslint.config.js,src/App.tsx,src/main.tsx}`, `server/{package.json,tsconfig.json,src/index.ts}`, `shared/{package.json,tsconfig.json,src/index.ts}` · Verify: `pnpm install && pnpm typecheck && pnpm lint && pnpm build` all pass; `pnpm --filter @cortex/client dev` shows "Cortex" centered. · Notes: folder is not a git repo yet — run `git init`.

- 2026-11-27 · 0.2 · Dev loop: client deps (TanStack Query + devtools, date-fns), server deps (drizzle-orm, better-sqlite3 13 — native binding loads, FTS5 available, drizzle-kit, vitest, @types/*). Server: `env.ts` (PORT 3001, `CORTEX_DB_PATH`, version from package.json), tiny `lib/logger.ts`, `app.ts` (cors → 5173, json 5mb), `routes/health.ts`, `index.ts`. Client: Vite proxy `/api` → 3001 (strictPort 5173), `lib/api.ts`, `lib/query-keys.ts`, `app/providers.tsx` (QueryClient staleTime 30s / retry 1 + devtools), temporary health line in `App.tsx`. · Verify: `pnpm dev`, open http://localhost:5173 → under "Cortex" it shows "API ok · v0.1.0 · …\server\data\cortex.db"; `curl localhost:5173/api/health` returns JSON. · Notes: better-sqlite3 needed no `approve-builds` (allowed in `pnpm-workspace.yaml`).

- 2026-11-27 · 0.3 · Theme: Midnight Indigo tokens (light + dark) incl. sidebar, brand, highlight, easy/medium/hard, GitHub heat ramp, charts, all mapped via `@theme inline`; `bg-brand` / `text-brand` utilities; `.markdown` placeholder; Geist + Geist Mono; `ThemeProvider` (light/dark/system, `localStorage["cortex-theme"]`, live system follow, no transition flicker on switch); pre-paint script in `index.html`; `ThemeToggle` (sun/moon/monitor menu); `LogoMark` + new favicon; dev-only `/_ui` preview; shadcn components added: badge, card, input, label, dropdown-menu, sidebar (+ sheet), dialog, tooltip, skeleton, separator. · Files: `client/index.html`, `client/public/favicon.svg`, `client/src/{index.css,lib/theme.tsx,lib/use-theme.ts,features/settings/theme-toggle.tsx,components/common/logo-mark.tsx,pages/ui-preview.tsx,app/router.tsx,app/providers.tsx,main.tsx,hooks/use-mobile.ts,components/ui/*}` · Verify: `pnpm dev` → http://localhost:5173/_ui; switch Light/Dark/System from the top-right menu; reload in Dark — no white flash; badges, heat swatches, card and inputs look right in both modes.

- 2026-11-27 · 0.4 · App shell: `createBrowserRouter` with all §9.1 routes (placeholder pages via `PageHeader` + `EmptyState`), `AppShell` (collapsible icon sidebar, persisted), `AppSidebar` (logo + tagline, nav, gradient active bar, Settings pinned bottom, rail, tooltips when collapsed), `Topbar` (sidebar trigger, page title, search button with `Ctrl K` hint, **New problem** primary button with `N` hint → placeholder `QuickAddDialog`, theme toggle), providers (Theme, Query, Tooltip, Toaster bottom-right), route error boundaries, 404 page. Common components: `PageHeader`, `EmptyState`, `ErrorState`, `Kbd`, `LogoMark`, `ComingSoon`. Settings shows a real About card (version + DB path from `/api/health`, skeleton + error/retry). Shadcn `sonner`, `kbd` added. Removed `App.tsx`. · Files: `client/src/app/{router.tsx,providers.tsx,route-handle.ts,route-error.tsx,layout/*}`, `client/src/pages/*`, `client/src/components/common/*`, `client/src/lib/{keys.ts,ui-prefs.ts}`, `client/src/features/problems/quick-add-dialog.tsx`, `client/src/components/ui/{sidebar,sonner,kbd}.tsx` · Verify: `pnpm dev` → click through every sidebar item (active item gets the indigo→violet bar), collapse with the top-left button and reload (stays collapsed), hover icons when collapsed (tooltips), **New problem** opens a dialog, /nope shows the 404, /revision → Start session opens focus mode without sidebar; check Light and Dark at ~1280px and ~1024px wide. · Notes: verified by build + route checks only (no browser automation this session) — visual pass is on you.

- 2026-11-27 · 0.5 · Shortcuts: `features/shortcuts/` — `registry.ts` (all 64 §10 entries, typed `ShortcutId`, scopes + labels), `match.ts` (event → combo, typing/modal detection), `shortcut-context.ts` (`useShortcut`, `useShortcutScope`), `shortcut-provider.tsx` (single `keydown` listener, `g x` sequences with 1s timeout, input-ignoring, dialog mode), `shortcut-kbd.tsx`, `search.ts`, `shortcut-list.tsx`, `shortcuts-overlay.tsx` (`?`). Wired now: `mod+k` (placeholder toast), `n` (quick add), `mod+b` (sidebar), `?`, `g d/p/r/c/t/k/s`, `/` on the shortcuts page, `escape` exits revision focus mode. `/shortcuts` page with instant search. Pages declare their scopes. Ran Prettier over the workspace (code only; `*.md` ignored). · Files: `client/src/features/shortcuts/*`, `client/src/app/layout/{global-shortcuts.tsx,nav-items.ts,app-sidebar.tsx,topbar.tsx,app-shell.tsx}`, `client/src/app/providers.tsx`, `client/src/pages/*` · Verify: `pnpm dev` → press `g` then `p` (Problems), `g` `k` (Shortcuts), `?` (overlay with Global + Navigation + page shortcuts; on /problems it also lists Problems list), `Ctrl+B` (sidebar collapses/expands), `n` (dialog opens; `n`/`g p` do nothing while it's open), click into the shortcuts search and type `g` (no navigation), type `revision` (list filters instantly), `/` focuses the search, collapsed-sidebar tooltips show `G then D`, on /revision/session press `Esc` → back to board. · Notes: key normalisation checked with a scratch script (12/12 cases); no browser automation this session.

## Known issues / tech debt

- Search button in the top bar shows a "Command palette arrives in step 8.2" toast until 8.2.
- Sidebar count badges (To Revise / upsolve pending / active todos) not shown yet — need the APIs from Phase 2; add when the matching client hooks exist (3.1+).
- Client bundle is ~690 kB min (Vite >500 kB warning) — route-level `React.lazy` is planned in 8.4.

## Backlog (ideas — not in v1 scope)

- Automatic spaced-repetition suggestions (opt-in) based on attempt history
- Import solved lists from Codeforces API / LeetCode
- Image paste in notes (stored under server/data/uploads)
- Problem "similar to" links between problems
- Contest virtual-participation timer
- Weekly review page (what I learned this week, auto-generated from attempts + notes)
- Motion library for list enter/exit and layout animations
- Mobile / narrow layout