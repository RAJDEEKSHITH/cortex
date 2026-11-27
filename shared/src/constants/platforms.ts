export type DifficultyKind = "label" | "rating"

export const PLATFORM_IDS = [
  "leetcode",
  "codeforces",
  "codechef",
  "atcoder",
  "gfg",
  "cses",
  "hackerrank",
  "hackerearth",
  "interviewbit",
  "code360",
  "spoj",
  "other",
] as const

export type PlatformId = (typeof PLATFORM_IDS)[number]

export interface Platform {
  id: PlatformId
  name: string
  /** 2–4 letters for compact badges. */
  short: string
  difficultyKind: DifficultyKind
  /** Hostnames used by URL detection; subdomains (www., m.) match too. */
  urlHosts: readonly string[]
}

// prettier-ignore
export const PLATFORMS: readonly Platform[] = [
  { id: "leetcode", name: "LeetCode", short: "LC", difficultyKind: "label", urlHosts: ["leetcode.com", "leetcode.cn"] },
  { id: "codeforces", name: "Codeforces", short: "CF", difficultyKind: "rating", urlHosts: ["codeforces.com"] },
  { id: "codechef", name: "CodeChef", short: "CC", difficultyKind: "rating", urlHosts: ["codechef.com"] },
  { id: "atcoder", name: "AtCoder", short: "AC", difficultyKind: "rating", urlHosts: ["atcoder.jp"] },
  { id: "gfg", name: "GeeksforGeeks", short: "GFG", difficultyKind: "label", urlHosts: ["geeksforgeeks.org"] },
  { id: "cses", name: "CSES", short: "CSES", difficultyKind: "label", urlHosts: ["cses.fi"] },
  { id: "hackerrank", name: "HackerRank", short: "HR", difficultyKind: "label", urlHosts: ["hackerrank.com"] },
  { id: "hackerearth", name: "HackerEarth", short: "HE", difficultyKind: "label", urlHosts: ["hackerearth.com"] },
  { id: "interviewbit", name: "InterviewBit", short: "IB", difficultyKind: "label", urlHosts: ["interviewbit.com"] },
  { id: "code360", name: "Code360 (Naukri)", short: "C360", difficultyKind: "label", urlHosts: ["naukri.com"] },
  { id: "spoj", name: "SPOJ", short: "SPOJ", difficultyKind: "label", urlHosts: ["spoj.com"] },
  { id: "other", name: "Other", short: "—", difficultyKind: "label", urlHosts: [] },
]

export const PLATFORM_BY_ID = Object.fromEntries(PLATFORMS.map((p) => [p.id, p])) as Record<
  PlatformId,
  Platform
>
