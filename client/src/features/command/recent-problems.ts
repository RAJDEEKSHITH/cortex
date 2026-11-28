import { searchResultSchema, type SearchResult } from "@cortex/shared"
import { PREF_KEYS, readPref, writePref } from "@/lib/ui-prefs"

const MAX_RECENT = 5

// The palette renders recent entries exactly like search hits (minus the snippet).
const recentListSchema = searchResultSchema.omit({ snippet: true }).array()
export type RecentProblem = Omit<SearchResult, "snippet">

/** Last opened problems, newest first (§9.15). Anything unreadable counts as "none yet". */
export function readRecentProblems(): RecentProblem[] {
  const raw = readPref(PREF_KEYS.recentProblems)
  if (raw === null) return []
  try {
    const parsed = recentListSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data.slice(0, MAX_RECENT) : []
  } catch {
    return []
  }
}

function writeRecentProblems(list: RecentProblem[]) {
  writePref(PREF_KEYS.recentProblems, JSON.stringify(list))
}

/** Moves the problem to the front (also refreshes a stored title after a rename). */
export function rememberRecentProblem(problem: RecentProblem) {
  const rest = readRecentProblems().filter((p) => p.id !== problem.id)
  writeRecentProblems([problem, ...rest].slice(0, MAX_RECENT))
}

export function forgetRecentProblem(id: number) {
  const list = readRecentProblems()
  if (list.some((p) => p.id === id)) writeRecentProblems(list.filter((p) => p.id !== id))
}

/** After an import the stored ids may belong to different problems. */
export function clearRecentProblems() {
  writeRecentProblems([])
}
