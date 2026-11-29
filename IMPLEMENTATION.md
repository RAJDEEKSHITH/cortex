# IMPLEMENTATION.md — Cortex

> Source of truth for **what** to build. Rules for **how** are in `CLAUDE.md`. Status is in `PROGRESS.md`.

## Contents
1. Product overview
2. Glossary & core concepts
3. Architecture
4. Design system
5. Shared domain (platforms, patterns, mistakes, enums)
6. Database schema
7. Derived data & stats definitions
8. API specification
9. Client: routes, pages, components
10. Keyboard shortcuts
11. Phases & steps (with acceptance criteria)
12. Out of scope (v1)

---

## 1. Product overview

**Cortex** is a single-user, localhost web app that acts as a second brain for a long CP & DSA journey.

Core jobs:
1. **Log a problem in under 30 seconds** (paste link → platform/title auto-detected → patterns → save).
2. **Keep rich notes** per problem: markdown notes, a one-line *key insight*, and **multiple solution
   approaches**, each with time & space complexity (code is pasted, mostly C++).
3. **Record history honestly**: every solve / revision / re-solve with date, outcome (alone / hint /
   editorial / failed), time taken, and *why I got stuck* (mistake categories + notes).
4. **Revise deliberately**: a manual Kanban board *To Revise → Revising → Confident* (drag & drop,
   right-click, keyboard) and a focused flashcard-style revision session.
5. **Track contests**: rank, rating change, problems solved in contest vs upsolved, upsolve queue.
6. **See progress**: dashboard with time windows (today/7d/30d/90d/1y/all), GitHub-style heatmap,
   streaks, breakdowns by pattern/difficulty/platform, top recurring mistakes, honesty ratio.
7. **Todos** with drag-to-reorder.
8. **Keyboard-first**: command palette, navigation sequences, searchable shortcuts page.

Principles: fast (instant-feeling UI), honest data (help used is recorded), low friction logging,
beautiful in both light and dark mode, data is safe (backups, exports).

---

## 2. Glossary & core concepts

| Term | Meaning |
|---|---|
| **Problem** | One problem from a platform. Has metadata, notes, key insight, solutions, attempts. |
| **Solution** | One approach to a problem (e.g. "Brute force", "Two pointers"). Name + time complexity + space complexity + markdown body (code pasted in a ```cpp block). Ordered. |
| **Attempt** | A dated event on a problem. Types below. The attempt log is the source of all history and stats. |
| Attempt type `solve` | Trying the problem when it has **not been solved before**. Can fail. |
| Attempt type `revision` | Re-reading notes/solutions to refresh memory (no coding). No outcome. |
| Attempt type `resolve` | Coding it again **from scratch** after having solved it before. Has an outcome. |
| **Outcome** | For `solve`/`resolve`: `solved_alone`, `needed_hint`, `read_editorial`, `failed`. |
| **Solved** | A problem is solved once it has at least one `solve`/`resolve` attempt with outcome ≠ `failed`. `firstSolvedOn` = date of the earliest such attempt. |
| **Revision status** | Board column: `none` (not on board), `to_revise`, `revising`, `confident`. Manual only — no automatic scheduling. |
| **Source** | `practice` or `contest`. Contest problems link to a contest. |
| **Contest result** | For contest problems: `in_contest` (solved during contest), `upsolve_pending`, `upsolved`. |
| **Mistake** | A category from a fixed list (+ free text on the attempt) explaining why you got stuck / failed. |
| **Pattern** | From a fixed two-level list: category → pattern (e.g. `dp/bitmask-dp`). |
| **Tag** | Free-form lowercase label for anything the pattern list misses. |
| **Window** | Stats time range: `today`, `7d`, `30d`, `90d`, `1y`, `all` (inclusive of today; `7d` = today + previous 6 days, `1y` = 365 days). |
| **Activity** | Any attempt (all types). Used for heatmap and streaks. |

---

## 3. Architecture

```
Browser (localhost:5173)                 Node (localhost:3001)                Disk
React + TanStack Query  ── /api/* ──►  Vite proxy ─► Express 5 ─► services ─► SQLite (server/data/cortex.db)
        ▲                                               │                     backups/ (daily copies)
        └──────────── @cortex/shared (zod schemas, constants, types) ◄──────┘  exports/ (markdown)
```

- **pnpm workspace** with `client`, `server`, `shared`. `shared` is consumed as TypeScript source
  (`"main"` and `"types"` → `./src/index.ts`); Vite and tsx both compile it on the fly. No build step.
- Server runs with `tsx watch` in dev and `tsx` for "start". `tsc --noEmit` is typecheck only.
- Server module setup: `"type": "module"`, tsconfig `module: "ESNext"`, `moduleResolution: "Bundler"`.
- Ports: client **5173**, server **3001**. Vite proxy: `/api` → `http://127.0.0.1:3001`.
  The server listens on `127.0.0.1` only, rejects requests whose Host isn't `localhost` / `127.0.0.1` /
  `[::1]` (400), and sends no CORS headers.
- DB path default `server/data/cortex.db` (override with `CORTEX_DB_PATH`). Directory created on start.

### Package names & scripts

Root `package.json` (`"private": true`):
```jsonc
{
  "scripts": {
    "dev": "pnpm -r --parallel --filter @cortex/client --filter @cortex/server dev",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm --filter @cortex/client lint",
    "test": "pnpm -r --if-present test",
    "build": "pnpm --filter @cortex/client build",
    "db:generate": "pnpm --filter @cortex/server db:generate",
    "db:migrate": "pnpm --filter @cortex/server db:migrate",
    "db:studio": "pnpm --filter @cortex/server db:studio",
    "db:seed": "pnpm --filter @cortex/server db:seed",
    "db:reset": "pnpm --filter @cortex/server db:reset",
    "format": "prettier --write ."
  }
}
```
`pnpm-workspace.yaml` lists `client`, `server`, `shared`. Native build scripts must be allowed for
`better-sqlite3` and `esbuild` (use `pnpm approve-builds` — it writes the right config for the
installed pnpm version).

Packages: `@cortex/client`, `@cortex/server`, `@cortex/shared`. Client and server depend on
`"@cortex/shared": "workspace:*"`.

---

## 4. Design system — "Midnight Indigo"

### 4.1 Feel
Calm, premium, focused (think Linear / Raycast). Dark-first but light mode equally polished.
Tinted near-black / off-white backgrounds, layered surfaces, hairline borders, restrained gradient
accents, generous but efficient spacing (Nova preset), crisp typography.

### 4.2 Tokens
All colors are CSS variables in `client/src/index.css`: `:root` = light, `.dark` = dark. Map the shadcn
token names to these values and expose custom tokens to Tailwind via `@theme inline`
(e.g. `--color-easy: var(--easy);` → `text-easy`, `bg-easy/15`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | `#F7F7FA` | `#0A0B10` | page |
| `--foreground` | `#12141C` | `#E7E9EE` | main text |
| `--card` / `--card-foreground` | `#FFFFFF` / `#12141C` | `#13151D` / `#E7E9EE` | cards, panels |
| `--popover` / `--popover-foreground` | `#FFFFFF` / `#12141C` | `#191C26` / `#E7E9EE` | menus, dialogs |
| `--sidebar` (+ shadcn sidebar tokens) | `#F1F2F6` | `#0D0F15` | sidebar |
| `--muted` | `#EEEFF4` | `#1A1D27` | subtle fills |
| `--muted-foreground` | `#5E6475` | `#8B90A0` | secondary text |
| `--secondary` / `--secondary-foreground` | `#ECEDF3` / `#12141C` | `#1E2130` / `#E7E9EE` | secondary buttons |
| `--accent` / `--accent-foreground` | `#ECEDF3` / `#12141C` | `#1E2130` / `#E7E9EE` | hover / selected rows |
| `--primary` / `--primary-foreground` | `#5B4FE0` / `#FFFFFF` | `#7C6CF6` / `#FFFFFF` | primary actions |
| `--border` | `#E3E5EC` | `#252836` | hairlines |
| `--input` | `#D9DCE5` | `#2A2E3D` | input borders |
| `--ring` | `#5B4FE0` | `#7C6CF6` | focus ring |
| `--destructive` | `#E11D48` | `#F43F5E` | delete |
| `--brand-from` | `#7A6FF2` | `#8B80F8` | logo gradient start (light indigo) |
| `--brand-to` | `#4A3ECF` | `#5A4BE6` | logo gradient end (deep indigo) |
| `--highlight` | `#0891B2` | `#22D3EE` | rare highlight (today cell, records, streak) |
| `--easy` | `#059669` | `#34D399` | Easy, Confident, success |
| `--medium` | `#D97706` | `#FBBF24` | Medium, To Revise, warning |
| `--hard` | `#E11D48` | `#FB7185` | Hard, failed, mistakes |
| `--heat-0` | `#EBEDF0` | `#161B22` | heatmap: no activity |
| `--heat-1` | `#9BE9A8` | `#0E4429` | heatmap level 1 |
| `--heat-2` | `#40C463` | `#006D32` | heatmap level 2 |
| `--heat-3` | `#30A14E` | `#26A641` | heatmap level 3 |
| `--heat-4` | `#216E39` | `#39D353` | heatmap level 4 |
| `--chart-1..5` | `#5B4FE0` `#0891B2` `#059669` `#D97706` `#E11D48` | `#7C6CF6` `#22D3EE` `#34D399` `#FBBF24` `#FB7185` | charts |

Badges use the token at ~12–15% alpha for background and the full token for text
(`bg-easy/15 text-easy`). Revision columns: To Revise = `medium`, Revising = `primary`,
Confident = `easy`.

Logo gradient utility (define once in CSS): `.bg-brand { background-image: linear-gradient(135deg, var(--brand-from), var(--brand-to)); }`
— a tonal indigo (same hue, light → dark), used **only for the logo mark** (and the favicon). Every other
accent (active nav bar, selection bars, key-insight edge, progress) is solid `--primary`; the selected
window pill is a neutral chip like the other segmented controls. *(Changed 2026-11-28 — the old
indigo → violet gradient looked muddy on small pills and invisible on 2–3px bars.)*

### 4.3 Typography
- **Geist** (sans) for UI, **Geist Mono** for code, kbd, complexities (`O(n log n)`), ratings.
  Use `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (keep whatever the Nova
  preset installed if equivalent).
- Scale: page title 24/600, section title 16/600, body 14/400, small 13, caption 12. Numbers in stats
  use `tabular-nums`. Big stat numbers 28–32/600.

### 4.4 Layout
- Desktop-first. Must look great at ≥1280px, remain usable at 1024px; 768px acceptable (sidebar collapses).
- App shell: collapsible left sidebar (icons + labels; collapsed = icons only), slim top bar,
  content max-width ~1280px centered with 24–32px padding.
- Radius: Nova defaults. Cards: `bg-card`, 1px `border`, no heavy shadow (subtle shadow only on
  popovers/dialogs).

### 4.5 Motion
Tailwind transitions only (`transition-colors`, `transition-[transform,opacity]`), 150–250ms ease-out.
Dialog/menus use shadcn/tw-animate enter/exit. Hover: slight bg change; cards lift 1px on hover
(`motion-safe:hover:-translate-y-px`). Drag: dnd-kit transforms. Respect reduced motion.

### 4.6 Theme switching
`ThemeProvider` in `lib/theme.tsx`: `light | dark | system`, stored in `localStorage["cortex-theme"]`,
applies `.dark` on `<html>`. Inline script in `index.html` applies the class **before paint**
(no flash). `system` follows `prefers-color-scheme` live.

### 4.7 Shiki themes
`github-light-default` for light, `github-dark-default` for dark (switch with theme). Code block
background uses `--muted` so blocks blend with the palette.

---

## 5. Shared domain (`shared/src/constants`)

### 5.1 Platforms (`platforms.ts`)

```ts
type DifficultyKind = "label" | "rating";
interface Platform {
  id: PlatformId; name: string; short: string;      // short = 2–3 letters for compact badges
  difficultyKind: DifficultyKind;
  urlHosts: string[];                                // for detection
}
```

| id | name | short | difficultyKind | hosts |
|---|---|---|---|---|
| `leetcode` | LeetCode | LC | label | leetcode.com, leetcode.cn |
| `codeforces` | Codeforces | CF | rating | codeforces.com |
| `codechef` | CodeChef | CC | rating | codechef.com |
| `atcoder` | AtCoder | AC | rating | atcoder.jp |
| `gfg` | GeeksforGeeks | GFG | label | geeksforgeeks.org |
| `cses` | CSES | CSES | label | cses.fi |
| `hackerrank` | HackerRank | HR | label | hackerrank.com |
| `hackerearth` | HackerEarth | HE | label | hackerearth.com |
| `interviewbit` | InterviewBit | IB | label | interviewbit.com |
| `code360` | Code360 (Naukri) | C360 | label | naukri.com |
| `spoj` | SPOJ | SPOJ | label | spoj.com |
| `other` | Other | — | label | — |

- `label` difficulties: `easy | medium | hard` (optional).
- `rating` difficulties: integer 800–4000 (optional — problems without a rating are allowed).
- Every problem may store **both** fields; the UI shows the field matching the platform's kind.

**URL detection** (`utils/url-detect.ts`): `detectFromUrl(url) → { platformId, externalId?, titleGuess? }`
- LeetCode `/problems/two-sum/...` → externalId `two-sum`, titleGuess `Two Sum`.
- Codeforces `/problemset/problem/1520/D`, `/contest/1520/problem/D`, `/gym/...` → externalId `1520D`.
- CodeChef `/problems/ABC` → `ABC`. AtCoder `/contests/abc300/tasks/abc300_d` → `abc300_d`.
- CSES `/problemset/task/1068` → `1068`. GFG `/problems/<slug>/1` → titleGuess from slug.
- Unknown host → `other`. Must never throw on malformed input.

### 5.2 Pattern categories (`patterns.ts`)

Two levels. Pattern id = `<category>/<pattern>`. Export `PATTERN_CATEGORIES` (ordered) and a flat
`PATTERNS` map (id → { id, name, categoryId }).

| Category (id) | Patterns (id: name) |
|---|---|
| Arrays & Hashing (`arrays`) | `hashing`: Hashing / Frequency, `prefix-sum`: Prefix Sum, `difference-array`: Difference Array, `kadane`: Kadane's, `sorting`: Sorting-based, `matrix`: Matrix Traversal, `cyclic-sort`: Cyclic Sort, `dutch-flag`: Dutch National Flag |
| Two Pointers (`two-pointers`) | `opposite-ends`: Opposite Ends, `fast-slow`: Fast & Slow, `same-direction`: Same Direction / Partition |
| Sliding Window (`sliding-window`) | `fixed`: Fixed Size, `variable`: Variable Size, `with-count`: With Hashmap / Count, `monotonic-deque`: Monotonic Deque |
| Binary Search (`binary-search`) | `on-index`: On Index, `on-answer`: On Answer, `rotated`: Rotated Array, `2d`: 2D / Matrix, `real`: On Real Values |
| Stack & Queue (`stack-queue`) | `simulation`: Stack Simulation, `monotonic-stack`: Monotonic Stack, `expression`: Expression Parsing, `deque`: Queue / Deque |
| Linked List (`linked-list`) | `reversal`: Reversal, `fast-slow`: Fast & Slow, `merge`: Merge, `dummy-node`: Dummy Node |
| Trees (`trees`) | `dfs`: DFS Traversal, `bfs`: BFS / Level Order, `bst`: BST Properties, `lca`: LCA, `diameter-paths`: Diameter / Path Sums, `construction`: Construction, `binary-lifting`: Binary Lifting, `euler-tour`: Euler Tour, `rerooting`: Rerooting |
| Heap (`heap`) | `top-k`: Top K, `k-way-merge`: K-way Merge, `two-heaps`: Two Heaps, `scheduling`: Scheduling |
| Graphs (`graphs`) | `bfs`: BFS, `dfs`: DFS, `multi-source-bfs`: Multi-source BFS, `0-1-bfs`: 0-1 BFS, `grid`: Grid Graphs, `cycle-detection`: Cycle Detection, `bipartite`: Bipartite, `topo-sort`: Topological Sort, `dijkstra`: Dijkstra, `bellman-ford`: Bellman-Ford, `floyd-warshall`: Floyd-Warshall, `mst`: MST, `dsu`: DSU / Union-Find, `scc`: SCC, `bridges-ap`: Bridges & Articulation Points, `euler-path`: Euler Path, `functional-graph`: Functional Graph |
| Dynamic Programming (`dp`) | `1d`: 1D DP, `2d-grid`: 2D / Grid DP, `knapsack-01`: 0/1 Knapsack, `knapsack-unbounded`: Unbounded Knapsack, `lis`: LIS, `lcs-edit`: LCS / Edit Distance, `interval`: Interval DP, `partition`: Partition DP, `strings`: DP on Strings, `subsequences`: DP on Subsequences, `trees`: DP on Trees, `bitmask`: Bitmask DP, `digit`: Digit DP, `state-machine`: State Machine (Stocks), `probability`: Probability / Expected Value, `sos`: SOS DP, `optimizations`: DP Optimizations (CHT, D&C, Knuth) |
| Greedy (`greedy`) | `sorting`: Sort + Greedy, `intervals`: Interval Scheduling, `exchange`: Exchange Argument, `with-heap`: Greedy with Heap |
| Backtracking (`backtracking`) | `subsets`: Subsets, `permutations`: Permutations, `combinations`: Combinations, `constraint`: Constraint Search, `meet-in-middle`: Meet in the Middle |
| Bit Manipulation (`bits`) | `tricks`: Bit Tricks, `xor`: XOR Properties, `mask-enum`: Bitmask Enumeration |
| Math & Number Theory (`math`) | `gcd-lcm`: GCD / LCM, `sieve`: Sieve, `factorization`: Prime Factorization, `modular`: Modular Arithmetic, `mod-inverse`: Modular Inverse, `combinatorics`: Combinatorics, `inclusion-exclusion`: Inclusion–Exclusion, `binpow`: Fast Exponentiation, `matrix-expo`: Matrix Exponentiation, `divisors`: Divisors, `probability`: Probability |
| Strings (`strings`) | `hashing`: String Hashing, `kmp`: KMP / Prefix Function, `z-function`: Z-function, `trie`: Trie, `manacher`: Manacher, `suffix-array`: Suffix Array, `palindromes`: Palindromes, `parsing`: Parsing / Simulation |
| Range Queries (`range`) | `sparse-table`: Sparse Table, `fenwick`: Fenwick Tree, `segment-tree`: Segment Tree, `lazy-seg`: Lazy Segment Tree, `sqrt`: Sqrt Decomposition, `mo`: Mo's Algorithm, `coord-compress`: Coordinate Compression |
| Geometry (`geometry`) | `basics`: Basics, `convex-hull`: Convex Hull, `sweep-line`: Sweep Line |
| Game Theory (`games`) | `nim-grundy`: Nim / Grundy, `minimax`: Minimax |
| Misc (`misc`) | `implementation`: Implementation / Simulation, `constructive`: Constructive, `interactive`: Interactive, `design`: Design (Data Structure), `ad-hoc`: Ad Hoc, `randomized`: Randomized |

### 5.3 Mistakes (`mistakes.ts`)

`{ id, name, description }`, grouped for the picker:

- **Understanding:** `misread-problem` Misread problem, `missed-constraint` Missed a constraint,
  `couldnt-find-approach` Couldn't find approach, `wrong-pattern` Wrong pattern recognized,
  `unproven-greedy` Greedy without proof.
- **Edge cases:** `missed-edge-case` Missed edge case, `off-by-one` Off-by-one, `index-base` 0 vs 1 indexing,
  `empty-input` Empty / n=1 input, `no-reset` Didn't reset between test cases.
- **Overflow & math:** `overflow` Integer overflow, `modulo` Modulo mistake, `precision` Floating precision.
- **Complexity:** `tle` TLE — wrong complexity, `mle` MLE, `slow-io` Slow I/O, `recursion-depth` Recursion depth / stack.
- **DP:** `dp-state` Wrong DP state, `dp-base` Wrong base case, `dp-transition` Wrong transition.
- **Implementation:** `implementation-bug` Implementation bug, `wrong-ds` Wrong data structure,
  `infinite-loop` Infinite loop, `forgot-sort` Forgot to sort.

### 5.4 Enums & windows (`enums.ts`, `windows.ts`, `heatmap.ts`)
- `ATTEMPT_TYPES = ["solve", "revision", "resolve"]`
- `OUTCOMES = ["solved_alone", "needed_hint", "read_editorial", "failed"]` (labels: Solved alone, Needed hint, Read editorial, Failed)
- `REVISION_STATUSES = ["none", "to_revise", "revising", "confident"]` (labels: —, To Revise, Revising, Confident)
- `SOURCES = ["practice", "contest"]`
- `CONTEST_RESULTS = ["in_contest", "upsolve_pending", "upsolved"]`
- `DIFFICULTY_LABELS = ["easy", "medium", "hard"]`
- `WINDOWS = ["today", "7d", "30d", "90d", "1y", "all"]` with labels Today, 7 days, 30 days, 90 days, 1 year, All time.
- `RATING_BUCKETS`: `<1000`, `1000–1199`, `1200–1399`, `1400–1599`, `1600–1799`, `1800–1999`, `2000–2199`, `2200–2399`, `2400+`.
- `HEATMAP_LEVELS`: count 0 → level 0; 1 → 1; 2–3 → 2; 4–5 → 3; 6+ → 4.

### 5.5 Shared utils
- `dates.ts`: `todayLocal()`, `toLocalDate(d: Date)`, `windowRange(window, today) → { from, to } | null` (null = all),
  `addDays(dateStr, n)`, `daysBetween(a, b)`, `isValidDateStr`.
- `format.ts`: `formatRelative(dateStr)` ("today", "yesterday", "3d ago", "2w ago", "Mar 4"), `difficultyText(problem)`.

---

## 6. Database schema (Drizzle, SQLite)

Conventions: integer `id` primary keys (autoincrement), timestamps `created_at` / `updated_at` as ISO
text, day-level dates as `YYYY-MM-DD` text, booleans as integer 0/1 (Drizzle `mode: "boolean"`),
camelCase in TS ↔ snake_case columns. All FKs `ON DELETE CASCADE` unless noted.

### `problems`
| column | type | notes |
|---|---|---|
| id | int pk | |
| title | text not null | |
| url | text null **unique** | duplicates rejected with 409 (show "already exists → open it") |
| platform | text not null | PlatformId |
| external_id | text null | from URL detection |
| difficulty_label | text null | easy/medium/hard |
| rating | int null | |
| source | text not null default 'practice' | |
| contest_id | int null → contests.id `ON DELETE SET NULL` | |
| contest_result | text null | only when source = contest |
| revision_status | text not null default 'none' | |
| board_position | real not null default 0 | ordering within revision column |
| revision_status_changed_at | text null | ISO, for "in column since" |
| key_insight | text not null default '' | one-liner (markdown inline allowed) |
| notes_md | text not null default '' | |
| is_starred | int bool not null default 0 | |
| first_solved_on | text null | **derived** (see §7) |
| last_activity_on | text null | **derived** |
| created_at / updated_at | text | |

Indexes: `platform`, `revision_status, board_position`, `first_solved_on`, `last_activity_on`, `contest_id`.

### `problem_patterns`
`problem_id` (fk) + `pattern_id` text — composite PK. Index on `pattern_id`.
Pattern ids are validated against the shared list on write.

### `problem_tags`
`problem_id` (fk) + `tag` text (lowercase, trimmed, 1–32 chars) — composite PK. Index on `tag`.

### `solutions`
| column | type | notes |
|---|---|---|
| id | int pk | |
| problem_id | int fk | |
| title | text not null | e.g. "Brute force", "Optimal — two pointers" |
| language | text not null default 'cpp' | default fence language for inserted code blocks |
| time_complexity | text not null default '' | e.g. `O(n log n)` |
| space_complexity | text not null default '' | |
| body_md | text not null default '' | explanation + pasted code |
| position | int not null | 0-based order |
| created_at / updated_at | text | |

### `attempts`
| column | type | notes |
|---|---|---|
| id | int pk | |
| problem_id | int fk | |
| type | text not null | solve / revision / resolve |
| outcome | text null | required for solve/resolve, null for revision |
| date | text not null | YYYY-MM-DD local |
| time_taken_min | int null | |
| notes | text not null default '' | why stuck / observations for this attempt |
| created_at | text | |

Index: `(problem_id, date)`, `date`, `type`.

### `attempt_mistakes`
`attempt_id` (fk) + `mistake_id` text — composite PK. Index on `mistake_id`.

### `contests`
| column | type | notes |
|---|---|---|
| id | int pk | |
| platform | text not null | |
| name | text not null | e.g. "Codeforces Round 950 (Div. 3)" |
| url | text null | |
| date | text not null | YYYY-MM-DD |
| is_rated | int bool not null default 1 | |
| rank | int null | |
| rating_before | int null | no longer entered (2026-11-28); kept so old data survives |
| rating_after | int null | no longer entered (2026-11-28); kept so old data survives |
| problems_total | int null | number of problems in the contest |
| notes_md | text not null default '' | post-contest reflection |
| created_at / updated_at | text | |

### `todos`
| column | type | notes |
|---|---|---|
| id | int pk | |
| text | text not null | |
| done | int bool not null default 0 | |
| done_at | text null | ISO |
| position | real not null | |
| problem_id | int null → problems.id `ON DELETE SET NULL` | optional link |
| created_at / updated_at | text | |

### FTS (Phase 8)
`problems_fts` FTS5 virtual table over `title, key_insight, notes_md, solutions_text` (solutions
concatenated), kept in sync by the service layer after writes (simpler than triggers across tables),
plus a rebuild function run on startup if counts mismatch. Created by the custom migration
`0001_problems_fts.sql` (rowid = `problems.id`, `unicode61 remove_diacritics 2` tokenizer);
`solutions_text` = each solution's title + body in display order.

---

## 7. Derived data & stats definitions

### 7.1 Derived problem fields — `recomputeProblemDerived(problemId)`
Called inside the same transaction after **any** attempt create/update/delete:
- `first_solved_on` = MIN(date) of attempts with type ∈ {solve, resolve} and outcome ≠ failed, else null.
- `last_activity_on` = MAX(date) of all attempts, else null.
- If problem is a contest problem with `contest_result = upsolve_pending` and it now has a successful
  attempt → set `contest_result = upsolved`. Reverse: `upsolved` with no successful attempt left (the
  attempt was deleted/edited) → back to `upsolve_pending`.

### 7.2 Positions (`lib/positions.ts`, server)
Fractional ordering for board and todos (ascending position = top to bottom). A move request gives
the neighbors in the target list **after** the drop: `beforeId` = item that ends up directly **above**,
`afterId` = item directly **below**.
- both → midpoint of their positions
- only `beforeId` (dropped at bottom) → its position + 1
- only `afterId` (dropped at top) → its position − 1
- neither (empty list) → 0
If the resulting gap to a neighbor is < 1e-6, renormalize that list to 0, 1, 2, … in the same transaction.
- Board move with **no neighbors into a non-empty column** (keyboard `shift+h/l`, "Move to…", session
  arrows) → appended at the bottom; same column with no neighbors → no-op. Quick add "Add to revision"
  also appends to the bottom of To Revise. Todo move with no neighbors → top of the active list.
- A neighbor that is no longer in the target list (stale client state) → 409 `CONFLICT`.

### 7.3 Stats (all accept `window` and `source` = `all | practice | contest`)
Let `[from, to]` be the window range (to = today). `source` filters problems (and therefore their attempts) —
in the summary this includes streaks, board counts and `upsolvePending`.
- **Problems solved** = count of problems with `first_solved_on` in range.
- **New problems logged** = count of problems with `created_at` date in range.
- **Revisions** = count of attempts type `revision` in range.
- **Re-solves** = count of attempts type `resolve` in range (and how many succeeded).
- **Active days** = distinct attempt dates in range.
- **Honesty ratio** = among problems first-solved in range: % whose *first successful attempt* had
  outcome `solved_alone`. Also return breakdown counts per outcome.
- **Avg time to solve** = average `time_taken_min` of successful first solves in range (ignore nulls).
- **Current streak** = number of consecutive days with ≥1 activity ending **today**, or ending
  **yesterday** if there is no activity today yet (streak not broken until the day ends).
- **Longest streak** = max consecutive-day run of activity over all time.
- **Heatmap** = for each date in the requested span: count of activities (mode `all`) or count of
  successful solve/resolve attempts (mode `solves`), plus level from `HEATMAP_LEVELS`.
- **Breakdowns** (problems first-solved in range): by category, by pattern (within a category),
  by difficulty label, by rating bucket, by platform, by source.
- **Top mistakes** = mistake ids ranked by count of attempts in range (top 5 + "other"), with the last
  date each occurred.
- **Revision board counts** = problems per revision status (not windowed).
- **Weak patterns** (all time, min 3 attempts): patterns ranked by share of attempts that were
  `failed`/`read_editorial`/`needed_hint`. Only `solve`/`resolve` attempts count (revisions have no
  outcome); patterns with no struggles are left out.
- **Breakdown order**: display order of the shared lists. `byCategory`, `byPattern`, `byPlatform`
  omit zero counts; `byDifficulty`, `byRatingBucket`, `bySource` always list every key (fixed axes).
  A problem counts once per category even with several patterns in it.

---

## 8. API specification

Base `/api`. JSON in/out. Validation errors → 400 with zod issues in `details`.

### Health
- `GET /api/health` → `{ ok: true, version, dbPath }`

### Problems
- `GET /api/problems` — query:
  `q` (title contains), `platform` (csv), `difficulty` (csv easy,medium,hard), `ratingMin`, `ratingMax`,
  `pattern` (csv pattern ids **or** category ids — category matches any pattern in it), `tag` (csv),
  `revision` (csv statuses), `source`, `contestId`, `outcome` (csv — matches first successful outcome; `unsolved` allowed),
  `starred` (bool), `dateField` (`solved` | `activity` | `created`, default `solved`), `from`, `to`,
  `sort` (`solved` | `activity` | `created` | `title` | `rating`, default `created`), `order` (`asc`|`desc`, default `desc`), `limit` (default 50, max 200), `offset`.
  → `{ items: ProblemListItem[], total }`.
  `ProblemListItem` = core fields + `patterns: string[]`, `tags: string[]`, `solutionCount`,
  `attemptCount`, `firstOutcome`.
  `dateField=activity` with `from`/`to` = problems having any attempt in range (used by heatmap click).
- `POST /api/problems` — body: problem fields + `patterns[]`, `tags[]`, optional `revisionStatus` (quick add "Add to revision"), optional
  `initialAttempt { type: "solve", outcome, date, timeTakenMin?, notes?, mistakes[] }`.
  → 201 `ProblemDetail`. URL duplicate → 409 `{ code: "DUPLICATE_URL", details: { id } }`.
- `GET /api/problems/:id` → `ProblemDetail` = all fields + patterns, tags, solutions (ordered),
  attempts (newest first, with mistakes), contest summary (id, name) if any.
- `PATCH /api/problems/:id` — partial: title, url, platform, externalId, difficultyLabel, rating,
  source, contestId, contestResult, keyInsight, notesMd, isStarred, patterns[], tags[] (arrays replace).
  → `ProblemDetail`.
- `DELETE /api/problems/:id` → 204.
- `GET /api/problems/check-url?url=` → `{ exists: boolean, id? }` (for instant duplicate warning in quick add).
- `GET /api/tags` → `{ tag, count }[]` sorted by count (autocomplete).

### Revision
- `GET /api/revision/board?platform=&pattern=` → `{ to_revise: BoardCard[], revising: BoardCard[], confident: BoardCard[] }`
  ordered by position. `BoardCard` = id, title, url, platform, difficultyLabel, rating, patterns (ids),
  keyInsight (present but UI hides by default), lastActivityOn, revisionStatusChangedAt, revisionCount.
- `POST /api/revision/move` — `{ problemId, status, beforeId?, afterId? }` → `{ id, status, position }`.
  `status = "none"` removes from board. Moving to a new column updates `revision_status_changed_at`.

### Solutions
- `POST /api/problems/:id/solutions` → 201 Solution (appended at end).
- `PATCH /api/solutions/:id` → Solution.
- `DELETE /api/solutions/:id` → 204 (re-pack positions).
- `PUT /api/problems/:id/solutions/order` — `{ ids: number[] }` → Solution[].

### Attempts
- `POST /api/problems/:id/attempts` — `{ type, outcome?, date, timeTakenMin?, notes?, mistakes[] }`.
  Rule: `solve` not allowed if the problem is already solved (use `resolve`) → 400 with helpful message;
  `revision` must have no outcome; others must. → 201 Attempt. Recomputes derived fields.
  History order is (date, id): `solve` attempts only up to the first successful solve, `resolve` only
  after it (so a backdated failed solve before the first success is fine; a same-day second solve is
  not). Create/patch are rejected only for *new* violations, so an already-inconsistent history
  (e.g. after deleting the first solve) doesn't block unrelated edits. Dates after today → 400.
- `PATCH /api/attempts/:id`, `DELETE /api/attempts/:id` → recompute derived fields. Delete is never blocked.

### Contests
- `GET /api/contests?platform=` → Contest[] (newest first) each with `solvedInContest`, `upsolved`,
  `upsolvePending`. Create/patch inputs no longer take ratings (unknown keys are stripped).
- `POST /api/contests`, `GET /api/contests/:id` (with its problems), `PATCH /api/contests/:id`, `DELETE /api/contests/:id`
  (problems keep existing; their contest link is nulled). POST (201) and PATCH return `ContestDetail`.
- `GET /api/contests/upsolve` → `ProblemListItem & { contest: { id, name, date } }[]` with `contest_result = upsolve_pending` (oldest contest first). Pending problems whose contest was deleted are not listed.
- ~~`GET /api/contests/rating-history`~~ — removed 2026-11-28 with the rating chart (see §9.11).

### Todos
- `GET /api/todos?status=active|done|all` → Todo[] (active by position; done by done_at desc). Each Todo carries `problem: { id, title, platform } | null` for the link chip.
- `POST /api/todos` (appended at top of active list), `PATCH /api/todos/:id` (text, done, problemId),
  `DELETE /api/todos/:id`, `POST /api/todos/move` `{ id, beforeId?, afterId? }` → Todo (only active todos;
  a done todo → 409). POST/PATCH return Todo.

### Stats
- `GET /api/stats/summary?window=&source=` → counts from §7.3 (solved, newLogged, revisions,
  resolves {total, succeeded}, activeDays, honesty {ratio, byOutcome}, avgSolveMin, currentStreak,
  longestStreak, boardCounts, upsolvePending) **plus the same numbers for the previous equal-length
  window** (for ↑/↓ deltas; null for `all`).
- `GET /api/stats/heatmap?mode=all|solves&year=YYYY` (omit year = last 365 days ending today; with a year =
  Jan 1 – Dec 31 of that year, future days included with count 0; not source-filtered)
  → `{ from, to, days: { date, count, level }[], total, years: number[] }` (`years` = years with any activity).
- `GET /api/stats/breakdown?window=&source=` → `{ byCategory, byPattern, byDifficulty, byRatingBucket, byPlatform, bySource }`.
- `GET /api/stats/mistakes?window=&source=` → `{ mistakeId, count, lastOn }[]`.
- `GET /api/stats/weak-patterns` → `{ patternId, attempts, struggleRate }[]` (top 8).
- `GET /api/stats/recent?limit=10` → recent attempts joined with problem title/platform.

### Search (Phase 8)
- `GET /api/search?q=&limit=` → `{ id, title, platform, difficultyLabel, rating, snippet }[]` via FTS5 (prefix matching, BM25 rank).
  Every word must match (each as a quoted prefix, so FTS syntax typed by the user is plain text);
  BM25 weights title 10, key insight 5, notes 1, solutions 1. `snippet` = the best excerpt from key
  insight → notes → solutions (markdown flattened to one line, hits wrapped in the shared
  `SNIPPET_MARK_START` / `SNIPPET_MARK_END` control characters), `""` when only the title matched.
- Problems list `q`: from `FTS_MIN_QUERY_LENGTH` (2) chars = FTS match **or** title substring; shorter = title substring only.

### Backup / export (Phase 8)
- `GET /api/export/json` → full dump `{ schemaVersion, exportedAt, problems, problemPatterns, problemTags, solutions, attempts, attemptMistakes, contests, todos }`, as a download `cortex-backup-YYYY-MM-DD.json`.
- `POST /api/import/json` — body = dump; validates `schemaVersion` and shape; **replaces all data** in a
  transaction (after an automatic DB backup). → `{ imported: counts }`.
- `POST /api/export/markdown` → writes `server/exports/cortex-md-YYYYMMDD-HHmm/<platform>/<id>-<slug>.md`
  (frontmatter: title, url, platform, difficulty, rating, patterns, tags, firstSolvedOn, revisionStatus;
  then key insight, notes, each solution with complexities, attempt history table). → `{ path, files }`.
- On server start (before migrations): `db.backup()` to `server/data/backups/cortex-YYYY-MM-DD.db` if today's doesn't exist;
  keep the newest 14. The backups folder is `backups/` next to the DB file (so `CORTEX_DB_PATH` keeps its own).
- Import's automatic backup: `cortex-pre-import-YYYYMMDD-HHmmss[-n].db` (never overwrites; newest 14 kept).
  Import keeps ids/timestamps/derived fields as in the dump, rebuilds the search index; a broken reference or
  duplicate → 400 `BAD_REQUEST` and nothing changes. Import route accepts bodies up to 200 MB.
- `GET /api/backups` → `{ dir, files: { name, sizeBytes, modifiedAt }[] }` (daily + pre-import files, newest first) — Settings' backups list.
- `POST /api/backups/:name/restore` *(added 2026-11-28)* — replaces all data with one of those files. Only names
  matching the daily / pre-import patterns are accepted (400 otherwise, 404 if missing). The file is copied to a
  temp dir, migrated to the current schema, read with the JSON export code and written through the import path —
  so a restore also takes a `cortex-pre-import-…` safety copy (restore that to undo). → `{ imported: counts }`.
- Markdown export: a second export in the same minute gets a `-2` suffix; frontmatter strings are JSON-quoted
  (valid YAML), platform and patterns use display names, unknown ids print raw.

---

## 9. Client

### 9.1 Routes
| Path | Page | Sidebar label / icon |
|---|---|---|
| `/` | Dashboard | Dashboard · `LayoutDashboard` |
| `/problems` | Problems list | Problems · `ListChecks` |
| `/problems/:id` | Problem detail | — |
| `/revision` | Revision board | Revision · `Columns3` |
| `/revision/session` | Revision session (focus mode) | — |
| `/contests` | Contests | Contests · `Trophy` |
| `/contests/:id` | Contest detail | — |
| `/todos` | Todos | Todos · `CheckSquare` |
| `/shortcuts` | Keyboard shortcuts | Shortcuts · `Keyboard` |
| `/settings` | Settings | Settings · `Settings` (pinned bottom) |
| `*` | Not found | — |

Sidebar badges (always visible, say what they count): Revision "N to revise" (To Revise column); Contests
"N to upsolve" (upsolve pending); Todos "N to do" (active). Tinted primary pill, hidden at 0; collapsed to icons → a
notification-style number badge on the icon's top-right (filled primary, `99+` cap) and the text in the tooltip. Sidebar width 15rem.

### 9.2 App shell
- **Sidebar** (shadcn `sidebar`): logo (tonal gradient mark + "Cortex" + tagline on hover/expanded),
  nav items, active item with indigo indicator bar, collapse with `mod+b`.
- **Top bar**: no page title (the page's own heading is the title; the active sidebar item shows where
  you are) — sidebar toggle on the left, then search button showing `Ctrl K` (opens palette), **New problem**
  primary button (`N`), theme toggle (sun/moon/monitor menu).
- Global: `QueryClientProvider` (staleTime 30s, refetchOnWindowFocus true, retry 1), `Toaster`
  (bottom-right), `ThemeProvider`, `ShortcutProvider`, error boundary with friendly fallback.

### 9.3 Shared UI components (`components/common`)
`PageHeader` (title, description, actions), `EmptyState` (icon, title, body, CTA), `Kbd` (renders
`mod` as Ctrl/⌘), `PlatformBadge` (short code, neutral), `DifficultyBadge` (label → easy/medium/hard
token; rating → neutral mono pill, color-tinted by bucket: <1200 easy, 1200–1799 primary, 1800–2199 medium, ≥2200 hard),
`PatternChip` (category · pattern, truncates), `OutcomeBadge`, `RevisionStatusBadge`, `ConfirmDialog`,
`StatCard` (label, value, delta ↑↓ vs previous window), `DateText` (relative with full-date tooltip),
`SkeletonList`, `ErrorState` (message + Retry).

### 9.4 Quick add problem (dialog, `N` from anywhere)
Order of fields (keyboard flows top → bottom, `mod+enter` saves, `mod+shift+enter` saves & opens a fresh form):
1. **Link** (autofocus). On paste/blur: `detectFromUrl` → sets platform, title (if guessable),
   externalId; calls `check-url` → if duplicate, show inline "Already logged — Open" link.
2. **Platform** — searchable select (all platforms; changes automatically from link but editable).
3. **Title** — required.
4. **Difficulty** — if platform kind `label`: segmented Easy / Medium / Hard (optional, keys 1/2/3 when focused);
   if `rating`: number input + quick chips 800…2400 (step 100 with arrow keys).
5. **Patterns** — multi-select combobox grouped by category, type-to-filter (matches category and
   pattern names), selected as chips.
6. **Tags** — chip input (Enter/comma to add, autocomplete from `/api/tags`).
7. **Source** — Practice / Contest toggle; Contest reveals contest select (+ "New contest" inline) and
   contest result (In contest / Upsolve pending / Upsolved).
8. **I solved it** section (expanded by default): outcome segmented (Alone / Hint / Editorial / Failed),
   date (default today, date picker), time taken (min), mistakes multi-select, quick note.
   A toggle "Just save to list (not attempted yet)" collapses it.
9. **Add to revision** toggle (off by default) → puts it in To Revise.
After save: toast "Logged Two Sum" with **Open** action. Target: logging a problem in < 30s.

### 9.5 Problems page
- Header: plain "Problems" title; the description line carries the count — "32 problems · searchable by title,
  notes and solutions." or, with filters, "6 of 32 problems match these filters." No page-level New problem
  button (the top bar has it on every page; the empty state keeps one).
- Toolbar: search input (`/` focuses), filter popovers: Platform, Difficulty (labels + rating range
  slider), Patterns (grouped multi-select), Tags, Revision status, Source, Outcome, Starred, Date
  (field + presets Today / 7d / 30d / 90d / 1y / All / custom range). Active filters show as removable
  chips with "Clear all". All in URL params.
- Sort menu. List rows (dense, not cards): star, title, platform badge, difficulty, top 2 pattern
  chips (+N), first outcome icon, solutions count, solved date (relative), revision status dot.
- Row interactions: click/Enter → open; **right-click context menu**: Open, Open problem link,
  Add to To Revise / Move to Revising / Mark Confident / Remove from board, Log attempt…, Star/Unstar,
  Copy link, Delete…. Keyboard `j/k` move selection, `r` → To Revise, `s` star, `o` open link, `a` log attempt.
- Pagination: "Load more" (offset) — fine for thousands of rows.
- Empty state: "Log your first problem" + `N` hint.

### 9.6 Problem detail page
Layout: main column (≈ 2/3) + right meta panel (≈ 1/3, sticky). Side by side from 1280px (`xl`); below that the meta panel
stacks under the main column (at 1024px with the sidebar open the content area is only ~690px).
- **Header**: title (inline editable), platform badge, difficulty badge, external link button (`o`),
  star (`s`), revision status dropdown (also `r` cycles none → to_revise → revising → confident),
  more menu (edit metadata, delete).
- **Key insight** callout at top: indigo-left-border card, editable inline (single line / short
  markdown). In revision session it is hidden until revealed.
- **Tabs**: Notes · Solutions (N) · History (N). Remember last tab per session.
  - **Notes**: markdown editor (see 9.7) with modes Edit / Split / Preview (`mod+/` cycles Edit↔Preview).
    **Autosave** 1.2s after last keystroke + `mod+s` immediate; status text "Saving… / Saved".
  - **Solutions**: tab strip of approaches (`[` / `]` to switch), each shows name, `Time O(…)` and
    `Space O(…)` mono badges, rendered markdown body with copy buttons on code blocks. Edit mode uses
    the same editor; `mod+shift+c` inserts a ```cpp block. Add approach (+), rename, delete, drag to reorder tabs.
  - **History**: vertical timeline of attempts (date, type icon, outcome badge, time taken, mistakes
    chips, notes). Edit / delete per item. **Log attempt** button (`a`).
- **Meta panel**: Patterns (editable chips), Tags (editable), Source/contest (link to contest),
  Dates (first solved, last activity, added), counters (revisions, re-solves, failures), external ID.

### 9.7 Markdown editor & viewer (`features/markdown`)
- **Editor**: CodeMirror 6 with markdown language + nested language highlighting for fenced code,
  line wrapping, theme matching tokens (transparent bg, `--foreground` text, `--primary` cursor/selection tint),
  Geist Mono 13–14px, placeholder text. Toolbar (small, ghost buttons): Bold, Italic, Code, Code block (cpp),
  Link, List, Checklist, Math. Paste of plain code into an empty line wraps it in ```cpp automatically
  only via the toolbar button (no magic on paste).
- **Viewer**: `react-markdown` + `remark-gfm` (tables, task lists) + `remark-math` + `rehype-katex`
  (import KaTeX CSS once). Custom renderers: headings with anchor spacing, links open in new tab,
  tables styled, blockquote as callout, **code blocks** via `CodeBlock`:
  - Shiki highlighter singleton created lazily with `createHighlighter({ themes: [light, dark], langs: [cpp, c, python, java, javascript, typescript, bash, json, markdown, text] })`; render plain `<pre>` until ready.
  - Language label + **Copy** button (toast "Copied"). Inline code styled with `--muted` bg.
- Typography for rendered markdown defined once (`.markdown` class in CSS) — no `@tailwindcss/typography` needed.

### 9.8 Log attempt dialog (`a`)
Fields: Type (Solve if unsolved; otherwise Revision / Re-solve), Outcome (hidden for Revision), Date
(default today), Time taken, Mistakes (grouped multi-select), Notes. `mod+enter` saves. After logging a
`revision`/`resolve` on a problem that's on the board, show a follow-up toast with actions
**→ Revising** / **→ Confident** / **Keep**.

### 9.9 Revision board (`/revision`)
- Three columns with header color (To Revise = medium, Revising = primary, Confident = easy) and counts.
- Filter bar: platform, pattern category. Button **Start session** (`mod+enter`) → `/revision/session`.
- Cards: title, platform badge, difficulty, 1–2 pattern chips, "in column 3d" / last revised relative.
  Click opens problem. Right-click menu: Move to…, Start session with this, Open link, Remove from board.
- **dnd-kit**: drag within and across columns, keyboard sensor enabled, drag overlay with slight
  scale/shadow, drop animation. **Optimistic** reorder; server `POST /api/revision/move`; rollback + toast on error.
- Keyboard: `j/k` within column, `h/l` across columns, `shift+h` / `shift+l` move selected card to
  previous/next column, `Enter` open, `x` remove from board (with undo toast).
- Empty column states with hints ("Right-click any problem → Add to revision").
- Board filters live in the URL (`?platform=&pattern=`, pattern = category ids). The session URL
  carries the same filters plus `start=<problemId>` for "Start session with this".

### 9.10 Revision session (`/revision/session`)
Focus mode (sidebar hidden, centered card). Queue = To Revise then Revising (respecting board filters).
For each problem: title, platform, difficulty, patterns, link (`o`). Hidden sections: Key insight,
Solutions, Notes — **Space** reveals next section, `shift+space` reveals all. Bottom actions:
**Log revision** (`1`), **Log re-solve** (`2` → opens attempt dialog with outcome), then move:
`←` To Revise, `↓` Revising, `→` Confident. `Esc` exits. Progress "3 / 12". End screen with summary.
The queue is a snapshot taken when the session loads (moves never reshuffle it); `start` goes first
from any column. Log revision (`1`) logs a revision dated today directly (once per problem); the
re-solve dialog skips the board follow-up toast (the session's own moves replace it).

### 9.11 Contests (`/contests`, `/contests/:id`)
- List page: table of contests (date, platform, name, unrated badge, rank, solved in contest /
  upsolved / pending), **Upsolve queue** card listing pending problems. **New contest** dialog.
  (The rating line chart was removed on 2026-11-28: ratings are typed by hand, so the chart is only
  right if every rated contest is logged, and each platform already shows the real graph. The rating
  fields went with it — ratings live on the platforms; Cortex keeps rank and the Rated flag.)
- Detail page: header (name, platform, date, link, rated), stat row (rank + "Unrated contest" note,
  solved X / total, upsolved X / leftover), problems list with contest result badges and quick actions (mark upsolved via
  log attempt), **Add problem** (opens quick add prefilled with contest), reflection notes (markdown, autosave).
- New / Edit contest dialog: name, platform, date (≤ today), link, Rated switch, rank, problems total.
  Creating navigates to the new contest. Delete (ConfirmDialog) keeps the problems, unlinked.
- **Add problem** prefill: platform, source = contest, this contest, result = In contest, attempt date =
  contest date (kept for "save & add another"). Pages open quick add with `useOpenQuickAdd()(prefill)`.
- "Log upsolve" (detail rows and the upsolve queue) opens the §9.8 log attempt dialog; a successful
  attempt moves the problem to Upsolved (§7.1).

### 9.12 Todos (`/todos`)
Full content width like the other list pages (no centred column). Input at top ("Add a todo…", Enter adds);
the row checkbox lines up under the input's "+" icon, the drag handle sits in the left gutter (shown on hover). Tabs Active / Done. Rows: drag handle, checkbox, text
(inline edit on double-click or `e`), optional linked problem chip (link via `mod+l` search popover),
delete. dnd-kit reorder (optimistic). Keyboard: `j/k` select, `x` toggle done, `e` edit, `Backspace`/`Delete`
delete (with undo toast). Tab in the URL (`?tab=done`). Undo of a delete re-creates the todo
(new id) and puts it back between its old neighbors (or marks it done again).

### 9.13 Dashboard (`/`)
Top: "Dashboard" title + today's date (no greeting), **window selector** pills (Today / 7d / 30d / 90d / 1y / All; keys `1`–`6`,
remembered in localStorage) and **source toggle** (All / Practice / Contest).
1. **Stat cards row**: Problems solved (Δ vs previous window), Revisions, Re-solves (succeeded/total),
   Active days, Current streak (lucide `Flame` icon, `--highlight` color when > 0, longest streak as
   subtitle), Honesty ratio (% solved alone + thin stacked outcome bar).
2. **Heatmap card** (full width): GitHub-exact layout — 53 week columns × 7 rows (Sun → Sat), month
   labels on top, Mon/Wed/Fri labels left, cells 11px with 3px gap, radius 2px, `--heat-*` colors,
   today's cell outlined with `--highlight`. Tooltip: "4 activities on Thursday, Nov 27, 2026".
   Legend "Less ▢▢▢▢▢ More". Mode toggle (All activity / Solves). Year selector (Last 12 months + years
   with data). Below: total for span, current streak, longest streak. **Click a day** → `/problems?dateField=activity&from=D&to=D`.
   Custom SVG component (`features/stats/heatmap/heatmap.tsx`), accessible (`role="grid"`, aria-labels;
   arrow keys move between days, Enter opens the day). Mode and year are local card state (not in the URL).
3. **Breakdown row**: (a) Patterns — horizontal bar chart by category, click a bar → expands to that
   category's patterns; (b) Difficulty — label counts (Easy/Medium/Hard) + rating bucket bars.
4. **Row**: Top mistakes (ranked list with counts, mini bars and "last: 3d ago"; hovering a row shows
   the mistake description) · Weak patterns (struggle rate bars) · Platforms (one split bar of the window's
   solved problems + legend with count and share; fixed color per platform, LeetCode / Codeforces /
   CodeChef / AtCoder get the four series colors, the rest share a neutral "Other" slice; no pie/donut).
5. **Row**: Revision board summary (3 counts, button to board), Upsolve pending count, Recent activity list (last 10).
Every card has skeletons and empty states ("No activity in this window").
The source toggle lives in the URL (`?source=`, omitted for All); the window in `localStorage["cortex-dashboard-window"]`.
The heatmap footer streaks are all-source (the heatmap itself is not source-filtered); the stat card streak follows the source.

### 9.14 Shortcuts page (`/shortcuts`) and `?` overlay
Search input (filters by description and keys), grouped by scope (Global, Navigation, Problems list,
Problem page, Editor, Revision board, Revision session, Todos, Dashboard, Dialogs). Each row: description
+ `Kbd` keys. `?` opens a compact dialog with Global + current-page shortcuts and a link to the full page.

### 9.15 Command palette (`mod+k`)
cmdk dialog. Groups: **Problems** (server search, debounced 150ms, shows platform + difficulty),
**Navigate** (all pages), **Actions** (New problem, New contest, Add todo, Start revision session,
Toggle theme, Export backup), **Recent** (last 5 opened problems, localStorage). Shows shortcut hints.
- Empty query: Recent, Actions, Navigate. Typing: Problems (hits show the matched snippet with the words
  highlighted), then Actions and Navigate filtered by word prefix of label/keywords. Selection resets to
  the first row whenever the rows change. `mod+k` toggles it (cmdk vim bindings off so it isn't swallowed).
- Actions that open a dialog or focus an input (New problem, New contest, Add todo) run after the palette
  has closed; Add todo opens /todos with "Add a todo…" focused. Recent = `localStorage["cortex-recent-problems"]`,
  written when a problem page shows (id, title, platform, difficulty), removed when the problem is deleted.

### 9.16 Settings (`/settings`)
Theme (Light / Dark / System). Data: **Download JSON backup** (fetched, then saved as a file — errors become toasts; the palette's "Export backup" does the same), **Import JSON backup** (file input →
file checked in the browser with `backupSchema` first, then a confirm dialog with the file's counts explaining it replaces everything; success invalidates every query and clears Recent problems), **Export Markdown** (shows output folder path),
backups info (location + list of recent backup files with dates, "safety copy" tag on pre-import files,
**Restore** button per file → confirm dialog → success toast with counts; invalidates every query and clears Recent problems). About: version, DB path.

### 9.17 Client data layer
- `lib/api.ts`: `api.get/post/patch/put/delete<T>(path, body?)` → typed JSON; throws `ApiError { status, code, message, details }`
  parsed from the error shape; handles 204.
- `lib/query-keys.ts`: `qk.problems.list(filters)`, `qk.problems.detail(id)`, `qk.revision.board(f)`,
  `qk.contests.list()`, `qk.contests.detail(id)`, `qk.todos(status)`, `qk.stats.*`, `qk.tags`, `qk.search.query(q)`.
- Invalidation map (helper `invalidateAfter(kind)`): attempt change → problems, problem detail, stats,
  revision, contests; problem change → problems, detail, revision, stats, tags, search; solution change → problems, search; contest change → contests,
  problems, stats; todo change → todos.

---

## 10. Keyboard shortcuts

Registry entry: `{ id, keys: string[], sequence?: boolean, description, scope, allowInInput?: boolean }`.
`mod` = Ctrl (Windows/Linux) / ⌘ (macOS). Sequences (e.g. `g` then `d`) time out after 1s.
Implementation: own small module (`features/shortcuts/`): registry, `ShortcutProvider` (single
`keydown` listener, scope stack from mounted pages/dialogs), `useShortcut(id, handler, { enabled })`.
Dialog open → only dialog + `allowInInput` shortcuts active.

| Scope | Keys | Action |
|---|---|---|
| Global | `mod+k` | Command palette |
| Global | `?` | Shortcuts overlay |
| Global | `n` | New problem (quick add) |
| Global | `/` | Focus page search (if page has one) |
| Global | `mod+b` | Toggle sidebar |
| Global | `escape` | Close dialog / exit focus mode |
| Navigation | `g d` / `g p` / `g r` / `g c` / `g t` / `g k` / `g s` | Dashboard / Problems / Revision / Contests / Todos / Shortcuts / Settings |
| Problems list | `j` / `k` | Next / previous row |
| Problems list | `enter` | Open problem |
| Problems list | `o` | Open problem link |
| Problems list | `r` | Add to To Revise |
| Problems list | `s` | Star / unstar |
| Problems list | `a` | Log attempt |
| Problem page | `e` | Edit notes |
| Problem page | `a` | Log attempt |
| Problem page | `o` | Open problem link |
| Problem page | `s` | Star / unstar |
| Problem page | `r` | Cycle revision status |
| Problem page | `[` / `]` | Previous / next solution |
| Problem page | `1` / `2` / `3` | Notes / Solutions / History tab |
| Editor | `mod+s` | Save now |
| Editor | `mod+/` | Toggle edit / preview |
| Editor | `mod+shift+c` | Insert C++ code block |
| Dialogs | `mod+enter` | Submit |
| Dialogs | `mod+shift+enter` | Submit & add another (quick add) |
| Revision board | `j` / `k`, `h` / `l` | Move selection within / across columns |
| Revision board | `shift+h` / `shift+l` | Move card to previous / next column |
| Revision board | `enter` | Open problem |
| Revision board | `x` | Remove from board |
| Revision board | `mod+enter` | Start revision session |
| Revision session | `space` / `shift+space` | Reveal next / all |
| Revision session | `1` / `2` | Log revision / log re-solve |
| Revision session | `←` / `↓` / `→` | Move to To Revise / Revising / Confident (and go next) |
| Todos | `j` / `k`, `x`, `e`, `delete` | Select, toggle done, edit, delete |
| Dashboard | `1`–`6` | Window: Today / 7d / 30d / 90d / 1y / All |

Discoverability: shortcuts shown in tooltips (`Kbd`), context menu items, palette entries, button hints.

---

## 11. Phases & steps

Each step lists **Do** and **Accept** (acceptance criteria). See CLAUDE.md §8 for the general
definition of done. One phase per session is the default pace.

### Phase 0 — Workspace & foundation
The user already scaffolded: `client` (Vite React TS, Tailwind v4, shadcn Base UI/Nova, react-router-dom),
`server` (Express + TypeScript, cors, zod), `shared` (`pnpm init`). **Verify first, then fill gaps.
Don't recreate what exists.**

**0.1 Workspace wiring**
- Do: inspect all three packages and report what exists. Root `package.json` (private, scripts from §3),
  `pnpm-workspace.yaml`, rename packages to `@cortex/client|server|shared`, `shared` package.json
  (`type: module`, `main`/`types`/`exports` → `./src/index.ts`, deps: `zod`, `date-fns`), add
  `"@cortex/shared": "workspace:*"` to client & server. Shared `tsconfig.json`. **One** root `.gitignore`
  (node_modules, dist, `server/data`, `server/exports`, `.env*` except `.env.example`, logs, editor/OS files);
  merge anything useful from `client/.gitignore` into it and delete the package-level ones.
  No `.env` files: all config has defaults in `server/src/env.ts`. `.prettierrc` (+ prettier dev dep at root).
  Don't run `git init` or any committing git command — the user manages git. If the folder is not a
  git repo yet, tell the user to run `git init`. Allow native builds (`pnpm approve-builds`) when needed.
- Accept: `pnpm install` clean from root; `shared/src/index.ts` exports a test constant importable
  from both client and server; `pnpm typecheck` passes.

**0.2 Dependencies & dev loop**
- Do: client add `@tanstack/react-query`, `@tanstack/react-query-devtools` (dev), `date-fns`, `lucide-react`
  (if missing). Server: ensure `express@5`, add `tsx` (dev), `drizzle-orm`, `better-sqlite3`,
  `@types/better-sqlite3` (dev), `drizzle-kit` (dev), `vitest` (dev); `type: module`; tsconfig per §3.
  Server scripts: `dev` (`tsx watch src/index.ts`), `start`, `typecheck`, `test`, `db:*` placeholders.
  Client scripts include `typecheck` (`tsc -b --noEmit` or equivalent). Vite proxy `/api` → 3001.
  `GET /api/health`. Remove axios/cookie-parser if present.
- Accept: `pnpm dev` from root starts both; opening the client shows a temporary health indicator
  fetched through the proxy; no CORS errors.

**0.3 Theme & typography**
- Do: implement §4 tokens in `index.css` (light + dark, `@theme inline` mappings incl. easy/medium/hard,
  heat-0..4, brand, highlight, chart-1..5), `.bg-brand`, `.markdown` base styles
  placeholder, Geist + Geist Mono, `ThemeProvider` + pre-paint script, theme toggle component.
- Accept: toggling Light/Dark/System works and persists; no flash on reload in dark; a temporary
  `/_ui` preview route shows buttons, badges (easy/medium/hard), heat swatches, card, input in both modes
  (remove the route at the end of Phase 0.4 or keep behind dev-only flag).

**0.4 App shell & routing**
- Do: `createBrowserRouter` with all §9.1 routes as placeholder pages using `PageHeader`; `AppShell`
  with shadcn `sidebar` (collapsible), top bar (search button, New problem button — opens placeholder
  dialog, theme toggle), providers (§9.2), error boundary, 404 page. Common components: `PageHeader`,
  `EmptyState`, `Kbd`, `ErrorState`.
- Accept: every route reachable from the sidebar; active state with indicator bar; collapse works
  and persists; layout looks polished in both themes at 1280px and 1024px.

**0.5 Shortcut system**
- Do: registry with **all** §10 entries (handlers wired later per feature), `ShortcutProvider`,
  `useShortcut`, sequence support, input-ignoring, scope stack; wire Global + Navigation shortcuts now;
  `?` overlay; `/shortcuts` page with search; `Kbd` shows Ctrl/⌘ by OS.
- Accept: `g p` navigates to Problems, `?` opens overlay, `mod+b` toggles sidebar, typing in an input
  doesn't trigger shortcuts, shortcuts page search filters instantly.

### Phase 1 — Shared domain & database

**1.1 Shared constants, schemas, utils**
- Do: everything in §5 (platforms, patterns, mistakes, enums, windows, heatmap levels, rating buckets),
  zod schemas + types for all entities and API inputs/outputs in §8, `url-detect`, `dates`, `format`.
  Vitest in shared with tests for `detectFromUrl` (each platform + garbage input) and `windowRange` /
  `addDays` across month/year boundaries.
- Accept: `pnpm test` green; no duplicate definitions anywhere else.

**1.2 Drizzle schema & migrations**
- Do: `db/schema.ts` per §6, `drizzle.config.ts`, `db/client.ts` (pragmas, data dir creation),
  `db/migrate.ts` (programmatic migrator, run on server start), scripts `db:generate`, `db:migrate`,
  `db:studio`, `db:reset` (Node script: delete DB files, migrate). Generate the initial migration.
- Accept: fresh start creates `server/data/cortex.db` with all tables + indexes; `pnpm db:studio` opens;
  `pnpm db:reset` works on Windows.

**1.3 Seed data**
- Do: `db/seed.ts`: ~30 realistic problems (LeetCode labels + Codeforces/CodeChef/AtCoder ratings),
  varied patterns/tags, 1–3 solutions each with complexities and real-looking C++ snippets, attempts
  spread over the last ~150 days (mix of outcomes, revisions, re-solves, mistakes) so heatmap and stats
  look alive, problems on all board columns, 4 contests with rating history and contest problems
  (incl. upsolve pending), 6 todos. Refuses to run if `problems` not empty unless `--force`.
  Uses the same services or a transaction directly; derived fields computed.
- Accept: `pnpm db:reset && pnpm db:seed` produces data; Drizzle Studio shows consistent derived fields.

### Phase 2 — API

**2.1 Server structure**
- Do: `app.ts` (json limit 5mb, request logger one-liner in dev), `validate()` middleware (params/query/body),
  `AppError` + error handler (shape from CLAUDE.md), 404 for unknown `/api/*`, `env.ts`. Startup: migrate → listen.
- Accept: invalid input returns 400 with zod details; unknown route 404 JSON; thrown error 500 JSON.

**2.2 Problems API**
- Do: all Problems endpoints + `/api/tags` + `check-url` per §8 with filters, sorting, pagination,
  create with patterns/tags/initial attempt (transaction), patch with array replacement, delete.
  `recomputeProblemDerived` in `services/problems.ts`.
- Accept: curl each endpoint; filter combinations work (pattern by category id, rating range,
  `dateField=activity`); duplicate URL → 409 with id.

**2.3 Solutions & attempts API**
- Do: endpoints per §8, position repacking, attempt rules (solve vs resolve vs revision), derived
  recompute + contest upsolved transition.
- Accept: logging first successful solve sets `first_solved_on`; deleting it recomputes; invalid
  combos rejected with clear messages.

**2.4 Revision, contests, todos API**
- Do: board + move (positions helper with renormalize), contests CRUD + upsolve + rating history,
  todos CRUD + move. Unit tests for `positions` helper.
- Accept: moves keep stable order across many operations; renormalize triggers on tiny gaps (test).

**2.5 Stats API**
- Do: all stats endpoints per §7.3/§8 in `services/stats.ts` (SQL aggregates where natural, small TS
  post-processing for streaks/heatmap). Vitest with in-memory DB: windows (incl. today boundaries),
  current streak (activity today / only yesterday / gap), longest streak, heatmap levels & span,
  honesty ratio, previous-window deltas, source filter. ~10–12 tests.
- Accept: tests green; seeded data returns sensible numbers.

### Phase 3 — Client data layer & problems

**3.1 Data layer**
- Do: `api.ts`, `query-keys.ts`, hooks for problems/solutions/attempts/revision/contests/todos/stats/tags,
  invalidation helper, optimistic helper pattern, toast on mutation errors. Common badges
  (`PlatformBadge`, `DifficultyBadge`, `PatternChip`, `OutcomeBadge`, `RevisionStatusBadge`, `DateText`).
- Accept: typecheck; hooks used by a temporary list render on Problems page.

**3.2 Quick add dialog**
- Do: §9.4 complete, incl. pattern picker (`PatternPicker`, reusable), tag input (`TagInput`), mistakes
  picker (`MistakePicker`), contest select, URL detection + duplicate check, keyboard flow, `N` shortcut.
- Accept: logging a LeetCode problem with link + 2 patterns + outcome takes < 30s using keyboard only;
  appears in list and dashboard data.

**3.3 Problems list page**
- Do: §9.5 complete: toolbar filters in URL, chips, sort, dense rows, selection, context menu, keyboard,
  load more, skeleton/empty/error states.
- Accept: reload keeps filters; right-click actions work; `j/k/enter/r/s/o/a` work.

### Phase 4 — Problem page

**4.1 Layout & metadata**
- Do: §9.6 header, key insight callout, tabs, meta panel with editable patterns/tags/source/contest,
  delete with confirm, related shortcuts.
- Accept: every metadata edit persists and reflects in list; `r` cycles revision status optimistically.

**4.2 Markdown editor & viewer**
- Do: §9.7 complete (CodeMirror themed for both modes, toolbar, Shiki code blocks with copy, KaTeX, GFM),
  notes autosave + `mod+s` + "Saved" status, unsaved-change guard on navigation.
- Accept: pasting C++ in a ```cpp block renders highlighted in both themes; math renders; autosave works.

**4.3 Solutions**
- Do: solution tabs CRUD, complexity fields (mono), drag reorder tabs, `[`/`]`, `mod+shift+c`.
- Accept: 3 approaches with different complexities display cleanly; order persists.

**4.4 Attempts & history**
- Do: timeline with edit/delete; wire the Log attempt dialog (§9.8, incl. the board follow-up toast — already built in 3.3 for the list's `a`) into the problem page.
- Accept: logging a re-solve updates history, stats and last activity; editing a date recomputes derived fields.

### Phase 5 — Revision & todos

**5.1 Revision board** — §9.9 complete with dnd-kit (pointer + keyboard sensors), optimistic moves, rollback.
- Accept: drag across columns is smooth, order persists after reload, keyboard moves work, failed request rolls back.

**5.2 Revision session** — §9.10 complete.
- Accept: can revise 5 problems keyboard-only (reveal, log, move) and see a summary.

**5.3 Todos** — §9.12 complete.
- Accept: add/edit/toggle/reorder/delete with undo; links to problems work.

### Phase 6 — Contests

**6.1 Contests list & detail** — §9.11 (without chart): table, new/edit dialog, detail page, upsolve queue,
add problem prefilled, reflection notes.
- Accept: logging an upsolve moves the problem from pending to upsolved and updates counts.

**6.2 Rating chart** — shadcn chart (Recharts) line chart with platform tabs and rich tooltip.
*(Removed 2026-11-28 — see §9.11 and the PROGRESS.md decisions log.)*
- Accept: chart reads well in both themes; empty state when no rated contests.

### Phase 7 — Dashboard

**7.1 Header & stat cards** — window pills (`1`–`6`, persisted), source toggle, 6 stat cards with deltas.
**7.2 Heatmap** — §9.13.2 complete (GitHub-exact, tooltip, legend, year selector, mode toggle, click-through).
**7.3 Breakdowns & lists** — pattern category bars with drill-down, difficulty/rating, platforms,
top mistakes, weak patterns, board summary, upsolve count, recent activity.
- Accept (phase): dashboard loads fast with seed data, everything matches API numbers, looks premium
  in both themes, every card has skeleton + empty state, heatmap day click filters the problems list.

### Phase 8 — Power features & data safety

**8.1 Full-text search** — FTS5 table + sync + `/api/search`; problems page search uses it when `q` has ≥ 2 chars (title-only fallback otherwise).
**8.2 Command palette** — §9.15 complete.
**8.3 Backups & export/import** — startup backup (keep 14), JSON export/import, Markdown export, Settings page §9.16.
**8.4 Polish pass** — consistency audit across pages (spacing, empty states, focus rings, tooltips with
shortcuts), reduced motion, 1024px layout, performance check (no unnecessary re-renders on list
selection, lazy-load CodeMirror/Shiki/Recharts routes with `React.lazy`), remove dev-only bits.
- Accept (phase): palette finds problems by note content; backup file appears in `server/data/backups`;
  export → import round-trip restores identical counts; Lighthouse-style smoothness (no jank when typing/dragging).

### Phase 9 — Docker (optional)
`Dockerfile` (single image: builds client, serves it statically from Express in production mode on one
port, runs server with tsx), `docker-compose.yml` with a volume for `server/data` and `server/exports`,
`pnpm start:prod` without Docker as well. README with run instructions.
- Accept: `docker compose up` serves the app at `http://localhost:3001`; data persists across restarts.

---

## 12. Out of scope (v1) → backlog in PROGRESS.md
Automatic spaced-repetition scheduling, confidence scores, auth/multi-user, cloud sync, mobile layout,
platform API sync (Codeforces/LeetCode import), image uploads in notes, Motion library animations,
custom keybindings, AI features.