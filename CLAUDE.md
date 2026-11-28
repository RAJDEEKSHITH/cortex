# CLAUDE.md — Cortex

> **Cortex** — your second brain for CP & DSA.
> A local-only (localhost) personal app to track solved problems, notes, multiple solutions with complexities,
> revision history, mistakes, contests, todos and progress stats.

This file holds the **rules**. It changes rarely.
- **What to build** → `IMPLEMENTATION.md` (the spec; source of truth for scope, data model, API, UI, phases).
- **Where we are** → `PROGRESS.md` (checklist, next step, decisions log, session log).

If these three files ever disagree: `PROGRESS.md` decisions log > `IMPLEMENTATION.md` > this file's examples.
Never silently deviate from the spec. If something in the spec is wrong or impossible, stop, explain, propose a fix,
and record the agreed change in the PROGRESS.md decisions log **and** update IMPLEMENTATION.md.

---

## 1. Session protocol (follow every session)

The user clears context between sessions and usually starts with:
*"Read IMPLEMENTATION.md and PROGRESS.md and continue."*

1. Read `PROGRESS.md` fully. Find the **Next step** line.
2. Read the matching phase/step in `IMPLEMENTATION.md`, plus any sections it references
   (schema, API, design system, shortcuts). Read the existing code you will touch before changing it.
3. Work on **one phase per session** (or a single step if the user names one). Do steps in order.
   Stop at a step boundary if the session is getting long — never leave a step half-done.
4. For each step, meet its **Definition of done** (section 8) before moving on.
5. After each step:
   - Tick it in `PROGRESS.md`, update **Next step**.
   - Add a short session-log entry: what was done, files touched, *how the user can verify it in the UI*.
   - Record any new decision in the decisions log; record shortcuts taken in "Known issues / tech debt".
6. End the session with a 3–5 line summary for the user: done, how to check it, what's next.

### Git — the user commits manually
- **Never run git commands that change history or the index** (`git init`, `add`, `commit`, `push`,
  `stash`, `reset`, `checkout`, branch changes). Read-only commands (`git status`, `git diff`) are fine.
- End **every response** that changed files with one short commit message, in a code block, in
  Conventional Commits style, e.g.:
  ```
  feat(2.3): add solutions and attempts API
  ```
  One line, imperative, ≤ 72 chars. Use `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`.

Ask the user only when a decision is genuinely theirs (product/UX choice not covered by the spec).
For technical choices not covered by the spec, choose the simplest option consistent with these rules,
and log it in the decisions log.

---

## 2. Stack (locked — do not swap)

| Layer | Choice |
|---|---|
| Package manager | **pnpm** workspaces (`client`, `server`, `shared`) |
| Client | React 19 + TypeScript + **Vite** |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`, CSS-first config, no `tailwind.config.js`) |
| Components | **shadcn/ui** — **Base UI** primitives, **Nova** preset (Lucide icons, Geist font) |
| Routing | React Router v7 (`react-router-dom`, `createBrowserRouter`) |
| Server state | **TanStack Query v5** |
| HTTP | native `fetch` via `client/src/lib/api.ts` (**no axios**) |
| Drag & drop | **dnd-kit** (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`) |
| Markdown edit | CodeMirror 6 (`@uiw/react-codemirror`, `@codemirror/lang-markdown`, `@codemirror/language-data`) |
| Markdown view | `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + **Shiki** for code blocks |
| Command palette | `cmdk` (via shadcn `command`) |
| Toasts | `sonner` (via shadcn `sonner`) |
| Charts | custom SVG / CSS components (heatmap, bars). Recharts was removed with the rating chart (2026-11-28); re-add shadcn `chart` only if a real chart needs it |
| Dates | `date-fns` |
| Validation | **zod** (schemas live in `shared`, used by both client and server) |
| Server | Node + **Express 5** + TypeScript, run with **tsx** (never compiled for running) |
| Database | **SQLite** via **better-sqlite3** + **Drizzle ORM** + drizzle-kit |
| Tests | **Vitest** (small, targeted — see section 7) |

**Not used (on purpose):** axios, cookie-parser, auth of any kind, Redux/Zustand (TanStack Query + URL
params + local component state are enough), Framer Motion (Tailwind transitions only), CSS-in-JS,
any component library other than shadcn/Base UI, hotkey libraries (we have our own small registry).

### Dependency policy
- Only add dependencies listed in this file or named in the current step of `IMPLEMENTATION.md`.
- Anything else: don't add it unless it solves something genuinely hard; if you do, log it in the
  PROGRESS.md decisions log with the reason.
- Add shadcn components with `pnpm dlx shadcn@latest add <name>` **from `client/`**.

### Base UI note (important)
shadcn here is generated on **Base UI**, not Radix. Base UI uses a **`render` prop** where Radix used
`asChild`. Do not write `asChild`. Don't import from `@radix-ui/*`. Look at the generated files in
`client/src/components/ui` for the correct API before using a component.

---

## 3. Repository layout

```
/                       (repo root — pnpm workspace)
├─ CLAUDE.md  IMPLEMENTATION.md  PROGRESS.md
├─ package.json         root scripts only (private)
├─ pnpm-workspace.yaml
├─ client/              @cortex/client  — Vite React app (port 5173)
│  └─ src/
│     ├─ app/           router.tsx, providers.tsx, layout/ (AppShell, Sidebar, Topbar)
│     ├─ pages/         one file/folder per route
│     ├─ features/      problems/ solutions/ attempts/ revision/ contests/ todos/ stats/
│     │                 markdown/ shortcuts/ command/ settings/  (components + hooks per feature)
│     ├─ components/
│     │  ├─ ui/         shadcn-generated (edit sparingly, prefer variants)
│     │  └─ common/     PageHeader, EmptyState, Kbd, PlatformBadge, DifficultyBadge, PatternChip, ConfirmDialog…
│     ├─ lib/           api.ts, query-keys.ts, utils.ts (cn), theme.tsx, positions.ts
│     └─ index.css      Tailwind + theme tokens (the ONLY place colors are defined)
├─ server/              @cortex/server  — Express API (port 3001)
│  ├─ src/
│  │  ├─ index.ts       start server (runs migrations, startup backup)
│  │  ├─ app.ts         express app (exported for tests)
│  │  ├─ env.ts         config with defaults (PORT=3001, CORTEX_DB_PATH) — no .env file required
│  │  ├─ db/            client.ts, schema.ts, migrate.ts, seed.ts, reset.ts
│  │  ├─ routes/        thin: parse/validate → call service → respond
│  │  ├─ services/      business logic + queries
│  │  ├─ middleware/    validate.ts, error.ts
│  │  └─ lib/           errors.ts, positions.ts, dates.ts
│  ├─ drizzle/          generated migrations (committed)
│  ├─ data/             cortex.db, backups/   (gitignored)
│  └─ exports/          markdown exports       (gitignored)
└─ shared/              @cortex/shared — imported as TS source by client and server
   └─ src/
      ├─ index.ts       barrel export
      ├─ constants/     platforms.ts, patterns.ts, mistakes.ts, enums.ts, windows.ts, heatmap.ts
      ├─ schemas/       zod schemas + inferred types per entity / API input
      └─ utils/         url-detect.ts, dates.ts, format.ts
```

---

## 4. Commands (root)

| Command | Does |
|---|---|
| `pnpm dev` | runs client (5173) and server (3001) in parallel |
| `pnpm typecheck` | `tsc --noEmit` in every package |
| `pnpm lint` | eslint (client) |
| `pnpm test` | vitest in server + shared |
| `pnpm build` | client production build (sanity check) |
| `pnpm db:generate` | drizzle-kit generate migration from schema |
| `pnpm db:migrate` | apply migrations (also auto-applied on server start) |
| `pnpm db:studio` | Drizzle Studio to browse data |
| `pnpm db:seed` | insert sample data (refuses if data exists unless `--force`) |
| `pnpm db:reset` | delete DB file + re-migrate (asks no questions — dev only) |

Use `pnpm --filter @cortex/client add <pkg>` (or `server` / `shared`) to add deps to one package.

The user is on **Windows (Git Bash / MINGW64)**. Scripts must be cross-platform: no `rm -rf`, `cp`,
`export X=`; use Node scripts or cross-platform packages. Build paths with `path.join`.

---

## 5. Coding conventions

### General
- TypeScript `strict`. No `any` (use `unknown` + narrowing). No non-null `!` unless provably safe.
- Small files: components < ~200 lines, split when larger. One component per file. Named exports.
- Naming: files `kebab-case.ts(x)`, components `PascalCase`, hooks `useThing`, constants `UPPER_SNAKE`.
- Imports from shared: `import { ... } from "@cortex/shared"`. Client alias `@/` → `client/src`.
- No dead code, no commented-out code, no `console.log` left behind (server uses the tiny logger).
- Comments explain *why*, not *what*.

### Shared package
- All enums, constants (platforms, patterns, mistakes, windows), zod schemas and API types live in
  `shared`. **Never duplicate** these in client or server.
- Types are inferred from zod: `export type Problem = z.infer<typeof problemSchema>`.

### Dates (read this — easy to get wrong)
- Day-level facts (attempt date, first solved, contest date) are stored as **local date strings
  `YYYY-MM-DD`**. Timestamps (`createdAt`, `updatedAt`) are ISO strings.
- Get today with `todayLocal()` from `shared/utils/dates.ts` (uses `date-fns` `format(new Date(), "yyyy-MM-dd")`).
- **Never** use `new Date().toISOString().slice(0, 10)` for a local date — in IST it returns
  yesterday's date before 05:30.
- Window math (today/7d/30d/…) is done on date strings via helpers in `shared/utils/dates.ts`.

### Server
- Routes are thin. Every input (params, query, body) validated with the shared zod schema via
  `validate()` middleware. Business logic lives in `services/`.
- Express 5 forwards rejected promises to the error handler — no try/catch boilerplate in routes.
- Error response shape: `{ "error": { "code": string, "message": string, "details"?: unknown } }`
  with proper status (400 validation, 404 not found, 409 conflict, 500 unexpected).
- Success responses return the resource / payload directly (no `{ data: … }` wrapper).
- Multi-table writes run in a **transaction**.
- SQLite pragmas on open: `journal_mode = WAL`, `foreign_keys = ON`.
- Schema changes: edit `db/schema.ts` → `pnpm db:generate` → commit the migration. Never hand-edit
  applied migrations.
- CORS: the client talks to the server through the **Vite proxy** (`/api` → `http://localhost:3001`).
  If `cors` is installed, restrict it to `http://localhost:5173`.

### Client
- All server data goes through TanStack Query hooks in `features/*/hooks`. Components never call
  `fetch` directly. Query keys come from `lib/query-keys.ts`.
- After mutations prefer **broad invalidation** (e.g. `["problems"]`, `["stats"]`) — localhost is fast,
  correctness beats cleverness.
- **Optimistic updates only for instant-feel interactions:** revision board moves, todo toggle/reorder,
  star toggle, revision status change. Always roll back on error and show a toast.
- Filter/sort state of list pages lives in **URL search params** (back button + reload keep it).
- Forms: controlled inputs + the shared zod schema for validation; show inline errors.
- Every async view has: skeleton loading state, empty state (with a CTA), error state (with retry).
- Destructive actions use `ConfirmDialog`, never `window.confirm`.

### Styling & UI quality bar
The user wants the UI **top-notch: modern, sophisticated, smooth, fast**. Treat this as a requirement.
- Colors come **only** from theme tokens in `client/src/index.css` (see IMPLEMENTATION.md §4).
  **No hardcoded hex/rgb in components.** Use Tailwind utilities mapped to tokens
  (`bg-card`, `text-muted-foreground`, `text-easy`, `bg-heat-3`, …).
- Both **light and dark** modes must look intentional. Check both for every new screen.
- **One accent color: solid indigo (`--primary`)** for buttons, the active nav bar, selection bars,
  progress and highlights. The only gradient is the **logo's tonal indigo** (`bg-brand`, same hue light →
  dark). Selected states in toggles are neutral chips, not filled color — filled indigo means "action".
- Hierarchy through spacing, weight and muted colors — not borders everywhere, not heavy shadows.
- Use `tabular-nums` for numbers in stats/tables.
- Icons: `lucide-react` only, 16px inline / 18–20px in nav.

### Motion
- Tailwind transitions / `tw-animate-css` only. Animate **only `transform` and `opacity`**.
- Durations 150–250ms, ease-out. Respect `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`).
- No layout-thrashing animations, no animation on initial data render of long lists.

### Keyboard
- Every shortcut is declared in the **registry** (`features/shortcuts/registry.ts`) and bound via
  `useShortcut(id, handler)`. Never add raw `keydown` listeners for app shortcuts.
- Shortcuts never fire while typing in inputs/textareas/CodeMirror, except those marked
  `allowInInput` (e.g. `mod+s`, `mod+enter`, `escape`).
- When adding a feature that has a shortcut in IMPLEMENTATION.md §10, wire it in the same step and show
  it in the UI (tooltip / menu item / palette entry) using the `Kbd` component.

### Accessibility
- All interactive elements reachable by keyboard with visible focus ring (`ring` token).
- Icon-only buttons have `aria-label`. Dialogs trap focus (Base UI does this — don't fight it).
- Color is never the only signal (difficulty badges also have text).

---

## 6. Data safety

This app stores the user's long-term learning history. Treat the database as precious.
- Never delete `server/data/` or run `db:reset` unless the user explicitly asks.
- Migrations must be additive where possible; if a destructive change is unavoidable, explain it and
  ask first.
- The startup backup (Phase 8) must never be disabled.

---

## 7. Testing (deliberately small)

The user pastes known-good solutions; we do **not** test UI or write broad coverage. We test only logic
where silent bugs are likely:
- `shared`: URL detection / title-from-slug, date-window helpers.
- `server`: stats calculations (windows, streaks, heatmap buckets, honesty ratio), position
  (fractional ordering) helper.
Tests use an in-memory SQLite DB created from the same Drizzle schema/migrations.

---

## 8. Definition of done (every step)

1. Acceptance criteria of the step in `IMPLEMENTATION.md` are met.
2. `pnpm typecheck` passes. `pnpm lint` passes. `pnpm test` passes (if tests exist).
3. `pnpm build` passes when client code changed.
4. Server endpoints touched were exercised (e.g. with `curl`) and responses look right.
5. No hardcoded colors, no `any`, no stray logs, no unused files.
6. `PROGRESS.md` updated (tick, next step, session log with "how to verify in the UI").
7. A short commit message is given at the end of the response (the user commits manually).

---

## 9. Don'ts

- Don't add features that aren't in the spec "while you're there". Put ideas in PROGRESS.md backlog.
- Don't restructure folders or rename shared types without logging a decision.
- Don't install packages globally or require the user to install system software.
- Don't use `localStorage` for anything except theme and small UI prefs (sidebar collapsed, last
  dashboard window).
- Don't break existing features: if a step changes shared types or schema, update all usages.