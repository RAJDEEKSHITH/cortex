import { readSessionPref, SESSION_KEYS, writeSessionPref } from "@/lib/ui-prefs"

export const PROBLEM_TABS = ["notes", "solutions", "history"] as const
export type ProblemTab = (typeof PROBLEM_TABS)[number]

export function isProblemTab(value: unknown): value is ProblemTab {
  return PROBLEM_TABS.some((t) => t === value)
}

/** Last tab used on any problem page in this browser session (§9.6). */
export function readProblemTab(): ProblemTab {
  const stored = readSessionPref(SESSION_KEYS.problemTab)
  return isProblemTab(stored) ? stored : "notes"
}

export function writeProblemTab(tab: ProblemTab) {
  writeSessionPref(SESSION_KEYS.problemTab, tab)
}
