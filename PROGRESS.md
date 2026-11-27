# PROGRESS.md — Cortex

> Living status file. Update after **every** step (see CLAUDE.md §1).

## Status

- **Current phase:** 2 — API
- **Next step:** **2.1 Server structure (validate, errors, logger)**
- **Last updated:** 2026-11-27 (Phase 1 done)

## Checklist

### Phase 0 — Workspace & foundation
- [x] 0.1 Workspace wiring (root scripts, pnpm-workspace, @cortex/* names, shared package, git, prettier)
- [x] 0.2 Dependencies & dev loop (TanStack Query, Drizzle, better-sqlite3, tsx, vitest, Vite proxy, /api/health)
- [x] 0.3 Theme & typography (Midnight Indigo tokens, GitHub heat colors, Geist, ThemeProvider, no flash)
- [x] 0.4 App shell & routing (sidebar, top bar, all routes, providers, error boundary, 404)
- [x] 0.5 Shortcut system (registry, provider, sequences, `?` overlay, /shortcuts page)

### Phase 1 — Shared domain & database
- [x] 1.1 Shared constants, schemas, utils (+ tests: url-detect, dates)
- [x] 1.2 Drizzle schema & migrations (+ db scripts, auto-migrate on start)
- [x] 1.3 Seed data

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
- 2026-11-27 — `shared/tsconfig.json` adds `lib: DOM` — `URL` (used by url-detect) is a web-standard global in both runtimes, and shared code runs in the browser; shared has no `@types/node`.
- 2026-11-27 — Shared tests live in `shared/test/*.test.ts` (included in the shared typecheck) rather than next to the sources.
- 2026-11-27 — `PatternId` / `MistakeId` / `PlatformId` are literal unions derived from the `as const` lists in `shared/constants`; zod schemas use `z.enum` on the derived tuples (one source of truth, typed lookups like `PATTERNS[id]`).
- 2026-11-27 — Input schemas export two types: `XInput` (`z.input`, what the client sends — defaults optional) and `XData` (`z.output`, what the server gets after defaults/trim/dedupe). Entity/response schemas export one `z.infer` type.
- 2026-11-27 — Query-string helpers in `shared/schemas/common.ts` (`csv`, `queryInt`, `queryBool`, `queryDate`, `queryId`) accept `a,b` and repeated keys; blank values = absent. The pattern filter accepts a pattern id **or** a category id (`patternFilterSchema`).
- 2026-11-27 — Window math: `1y` = 365 days inclusive of today; `previousWindowRange()` gives the equal-length range before it (for stat deltas); `DEFAULT_WINDOW = "30d"` (server default when `window` is omitted).
- 2026-11-27 — Problem list default sort `created desc` (spec named no default) — newest logged on top, and unsolved problems (null `first_solved_on`) aren't buried.
- 2026-11-27 — Spec additions recorded in IMPLEMENTATION.md §8: `BoardCard.url` (card "Open link", session `o`); create problem accepts `revisionStatus` (quick add "Add to revision"); Todo carries a `problem` ref (chip title); upsolve rows = `ProblemListItem + contest {id,name,date}`; rating points add `platform, rank, ratingDelta` (chart tooltip, §9.11); search results add `difficultyLabel, rating` (palette, §9.15).
- 2026-11-27 — Validation limits: title ≤ 300, key insight ≤ 1000, tags 1–32 chars (lowercased, no commas) and ≤ 20 per problem, patterns ≤ 20, `timeTakenMin` 1–1440, contest rating 0–5000, `problemsTotal` 1–50. A practice problem can't carry `contestId`/`contestResult` (400 on create; on PATCH the server checks the merged state).
- 2026-11-27 — `attemptOutcomeIssue(type, outcome)` in shared is the single outcome rule (revision → no outcome, solve/resolve → required); create refines with it, the server re-applies it to merged PATCHes.
- 2026-11-27 — DB: no SQL `CHECK` constraints on enum columns (zod validates at the API boundary; keeps migrations simple). Timestamps default in the app (`$defaultFn` / `$onUpdateFn`), not in SQL — raw SQL inserts must set `created_at`/`updated_at`.
- 2026-11-27 — Extra index `solutions(problem_id, position)` (not in §6) — every read is "solutions of a problem in order", and the FK cascade benefits.
- 2026-11-27 — `drizzle.config.ts` does not import `src/env.ts` (drizzle-kit loads config as CJS: no `import.meta`, no JSON import attributes); it repeats the default `./data/cortex.db` + `CORTEX_DB_PATH`.
- 2026-11-27 — `db/client.ts` exports `openDb(path)` (pragmas + data-dir creation; `":memory:"` for tests), `Db`, `Tx`, `DbExecutor` (services take `DbExecutor` so callers own the transaction). `db/migrate.ts` exports `runMigrations(db)` and runs itself only when executed directly (`lib/is-main.ts`). Server start = open → migrate → listen; how the db reaches routes/services is decided in 2.1.
- 2026-11-27 — Initial migration generated with `--name initial` → `server/drizzle/0000_initial.sql`.
- 2026-11-27 — `recomputeProblemDerived(db, problemId)` implemented in 1.3 in `services/problems.ts` (its spec'd home) because the seed needs it; 2.2 builds the rest of the service around it.
- 2026-11-27 — Seed: data in `server/src/db/seed-data/*` (contests, practice-core, practice-advanced, todos, types/helpers); dates written as "days ago" relative to today; deterministic PRNG (`mulberry32(42)`) adds filler revisions (every day 59–71 days ago → 15-day longest streak; ~25% of older days; last 14 days hand-written → current streak 7). Attempt order is asserted (solve until solved, resolve after). `--force` **wipes all tables** before seeding (dev only); without it the seed refuses if any problem exists.

## Session log

Newest at the bottom. Each entry: date · steps · summary · files · **how to verify in the UI** · notes.

- 2026-11-27 · planning · Product spec, rules and plan written (CLAUDE.md, IMPLEMENTATION.md, PROGRESS.md). User has scaffolded client (Vite React TS, Tailwind v4, shadcn Base UI/Nova, react-router-dom), server (Express + TS, cors, zod) and shared (`pnpm init`). TanStack Query not yet installed. · Verify: n/a.

- 2026-11-27 · 0.1 · Workspace wired: root `package.json` (scripts per spec §3, `packageManager pnpm@12.23.0`, prettier), root `pnpm-workspace.yaml`, packages renamed `@cortex/*`, `shared` set up as TS-source package (zod, date-fns, `APP_NAME` test constant), client & server depend on `@cortex/shared`, `tsconfig.base.json`, client tsconfig made `strict`, server tsconfig fixed (ESNext/Bundler, no rootDir/emit), one root `.gitignore`, `.prettierrc`/`.prettierignore`. Removed per-package lockfiles, `server/pnpm-workspace.yaml`, `client/.gitignore`, Vite template README/assets/App. · Files: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.prettierrc`, `.prettierignore`, `client/{package.json,tsconfig.app.json,tsconfig.node.json,eslint.config.js,src/App.tsx,src/main.tsx}`, `server/{package.json,tsconfig.json,src/index.ts}`, `shared/{package.json,tsconfig.json,src/index.ts}` · Verify: `pnpm install && pnpm typecheck && pnpm lint && pnpm build` all pass; `pnpm --filter @cortex/client dev` shows "Cortex" centered. · Notes: folder is not a git repo yet — run `git init`.

- 2026-11-27 · 0.2 · Dev loop: client deps (TanStack Query + devtools, date-fns), server deps (drizzle-orm, better-sqlite3 13 — native binding loads, FTS5 available, drizzle-kit, vitest, @types/*). Server: `env.ts` (PORT 3001, `CORTEX_DB_PATH`, version from package.json), tiny `lib/logger.ts`, `app.ts` (cors → 5173, json 5mb), `routes/health.ts`, `index.ts`. Client: Vite proxy `/api` → 3001 (strictPort 5173), `lib/api.ts`, `lib/query-keys.ts`, `app/providers.tsx` (QueryClient staleTime 30s / retry 1 + devtools), temporary health line in `App.tsx`. · Verify: `pnpm dev`, open http://localhost:5173 → under "Cortex" it shows "API ok · v0.1.0 · …\server\data\cortex.db"; `curl localhost:5173/api/health` returns JSON. · Notes: better-sqlite3 needed no `approve-builds` (allowed in `pnpm-workspace.yaml`).

- 2026-11-27 · 0.3 · Theme: Midnight Indigo tokens (light + dark) incl. sidebar, brand, highlight, easy/medium/hard, GitHub heat ramp, charts, all mapped via `@theme inline`; `bg-brand` / `text-brand` utilities; `.markdown` placeholder; Geist + Geist Mono; `ThemeProvider` (light/dark/system, `localStorage["cortex-theme"]`, live system follow, no transition flicker on switch); pre-paint script in `index.html`; `ThemeToggle` (sun/moon/monitor menu); `LogoMark` + new favicon; dev-only `/_ui` preview; shadcn components added: badge, card, input, label, dropdown-menu, sidebar (+ sheet), dialog, tooltip, skeleton, separator. · Files: `client/index.html`, `client/public/favicon.svg`, `client/src/{index.css,lib/theme.tsx,lib/use-theme.ts,features/settings/theme-toggle.tsx,components/common/logo-mark.tsx,pages/ui-preview.tsx,app/router.tsx,app/providers.tsx,main.tsx,hooks/use-mobile.ts,components/ui/*}` · Verify: `pnpm dev` → http://localhost:5173/_ui; switch Light/Dark/System from the top-right menu; reload in Dark — no white flash; badges, heat swatches, card and inputs look right in both modes.

- 2026-11-27 · 0.4 · App shell: `createBrowserRouter` with all §9.1 routes (placeholder pages via `PageHeader` + `EmptyState`), `AppShell` (collapsible icon sidebar, persisted), `AppSidebar` (logo + tagline, nav, gradient active bar, Settings pinned bottom, rail, tooltips when collapsed), `Topbar` (sidebar trigger, page title, search button with `Ctrl K` hint, **New problem** primary button with `N` hint → placeholder `QuickAddDialog`, theme toggle), providers (Theme, Query, Tooltip, Toaster bottom-right), route error boundaries, 404 page. Common components: `PageHeader`, `EmptyState`, `ErrorState`, `Kbd`, `LogoMark`, `ComingSoon`. Settings shows a real About card (version + DB path from `/api/health`, skeleton + error/retry). Shadcn `sonner`, `kbd` added. Removed `App.tsx`. · Files: `client/src/app/{router.tsx,providers.tsx,route-handle.ts,route-error.tsx,layout/*}`, `client/src/pages/*`, `client/src/components/common/*`, `client/src/lib/{keys.ts,ui-prefs.ts}`, `client/src/features/problems/quick-add-dialog.tsx`, `client/src/components/ui/{sidebar,sonner,kbd}.tsx` · Verify: `pnpm dev` → click through every sidebar item (active item gets the indigo→violet bar), collapse with the top-left button and reload (stays collapsed), hover icons when collapsed (tooltips), **New problem** opens a dialog, /nope shows the 404, /revision → Start session opens focus mode without sidebar; check Light and Dark at ~1280px and ~1024px wide. · Notes: verified by build + route checks only (no browser automation this session) — visual pass is on you.

- 2026-11-27 · 0.5 · Shortcuts: `features/shortcuts/` — `registry.ts` (all 64 §10 entries, typed `ShortcutId`, scopes + labels), `match.ts` (event → combo, typing/modal detection), `shortcut-context.ts` (`useShortcut`, `useShortcutScope`), `shortcut-provider.tsx` (single `keydown` listener, `g x` sequences with 1s timeout, input-ignoring, dialog mode), `shortcut-kbd.tsx`, `search.ts`, `shortcut-list.tsx`, `shortcuts-overlay.tsx` (`?`). Wired now: `mod+k` (placeholder toast), `n` (quick add), `mod+b` (sidebar), `?`, `g d/p/r/c/t/k/s`, `/` on the shortcuts page, `escape` exits revision focus mode. `/shortcuts` page with instant search. Pages declare their scopes. Ran Prettier over the workspace (code only; `*.md` ignored). · Files: `client/src/features/shortcuts/*`, `client/src/app/layout/{global-shortcuts.tsx,nav-items.ts,app-sidebar.tsx,topbar.tsx,app-shell.tsx}`, `client/src/app/providers.tsx`, `client/src/pages/*` · Verify: `pnpm dev` → press `g` then `p` (Problems), `g` `k` (Shortcuts), `?` (overlay with Global + Navigation + page shortcuts; on /problems it also lists Problems list), `Ctrl+B` (sidebar collapses/expands), `n` (dialog opens; `n`/`g p` do nothing while it's open), click into the shortcuts search and type `g` (no navigation), type `revision` (list filters instantly), `/` focuses the search, collapsed-sidebar tooltips show `G then D`, on /revision/session press `Esc` → back to board. · Notes: key normalisation checked with a scratch script (12/12 cases); no browser automation this session.

- 2026-11-27 · 1.1 · Shared domain: `constants/` (platforms, 124 patterns in 18 categories, 24 mistakes in 6 groups, enums + labels, rating buckets, windows, heatmap levels), `utils/` (`dates`: todayLocal, toLocalDate, isValidDateStr, parseDateStr, addDays, daysBetween, windowRange, previousWindowRange, eachDate, localDateOfIso; `format`: formatRelative, difficultyText; `url-detect`: detectFromUrl, titleFromSlug), `schemas/` (common helpers, errors, attempt, solution, problem, revision, contest, todo, stats, search, backup — entities + every §8 input/output). Vitest in shared: 44 tests (each platform URL, garbage input, window/addDays across month/year/leap boundaries, formatRelative, heat levels, rating buckets). · Files: `shared/src/{constants,utils,schemas}/*`, `shared/src/index.ts`, `shared/test/*`, `shared/{package.json,tsconfig.json}` · Verify: `pnpm test` → 44 passed. No UI change yet.

- 2026-11-27 · 1.2 · Database: `db/schema.ts` (all §6 tables, FKs, indexes, typed enum columns), `db/client.ts` (WAL + foreign keys, creates data dir), `db/migrate.ts` (programmatic migrator, also `pnpm db:migrate`), `db/reset.ts` (deletes db + WAL/SHM, re-migrates; friendly error if the file is locked), `drizzle.config.ts`, migration `drizzle/0000_initial.sql`; server start now migrates before listening. Scripts `db:generate|migrate|studio|reset` wired. · Files: `server/{drizzle.config.ts,drizzle/*,package.json}`, `server/src/{db/client.ts,db/schema.ts,db/migrate.ts,db/reset.ts,lib/is-main.ts,env.ts,index.ts}` · Verify: `pnpm dev` → `server/data/cortex.db` appears; `pnpm db:studio` → open https://local.drizzle.studio and see 8 tables (+ `__drizzle_migrations`). Checked on a scratch DB: migrate is idempotent, reset works on Windows.

- 2026-11-27 · 1.3 · Seed: 32 problems (20 LeetCode with labels, 7 Codeforces + 2 CodeChef with ratings, 2 AtCoder, 1 CSES), 33 solutions with C++ and complexities, 103 attempts over the last 150 days (all outcomes, revisions, re-solves, 30 mistake tags), 4 contests (3 Codeforces + 1 CodeChef; CF rating 1384 → 1452 → 1531 → 1487), 9 contest problems (5 in contest, 1 upsolved, 3 pending), board 5 / 3 / 4, 6 todos (2 linked, 2 done). Derived fields come from `recomputeProblemDerived`. · Files: `server/src/db/{seed.ts,seed-data/*}`, `server/src/services/problems.ts`, `server/package.json` · Verify: stop `pnpm dev`, run `pnpm db:reset && pnpm db:seed`, then `pnpm db:studio`: in `problems`, `first_solved_on` / `last_activity_on` are filled, "Arranging The Sheep" shows `upsolved`, "Implement Trie" has no dates. Running `pnpm db:seed` again refuses. Checked by SQL on a scratch DB: 0 derived-field mismatches, 0 invalid attempt rows, current streak 7, longest 15. · Notes: the real `server/data/cortex.db` is still empty (only created by a server start); seeding it is up to you.

## Known issues / tech debt

- Search button in the top bar shows a "Command palette arrives in step 8.2" toast until 8.2.
- Sidebar count badges (To Revise / upsolve pending / active todos) not shown yet — need the APIs from Phase 2; add when the matching client hooks exist (3.1+).
- Client bundle is ~690 kB min (Vite >500 kB warning) — route-level `React.lazy` is planned in 8.4.
- Duplicate-URL detection compares the trimmed URL exactly — `…/two-sum/` vs `…/two-sum/description/` count as different. URL normalisation is in the backlog.
- For 2.1: Express 5 `req.query` is a getter, so `validate()` can't assign parsed values back onto it — keep parsed input elsewhere (e.g. `res.locals`) or redefine the property.

## Backlog (ideas — not in v1 scope)

- Automatic spaced-repetition suggestions (opt-in) based on attempt history
- Import solved lists from Codeforces API / LeetCode
- Image paste in notes (stored under server/data/uploads)
- Problem "similar to" links between problems
- Contest virtual-participation timer
- Weekly review page (what I learned this week, auto-generated from attempts + notes)
- Motion library for list enter/exit and layout animations
- Mobile / narrow layout
- Normalise problem URLs (strip `/description/`, query, trailing slash) for duplicate detection