import { PLATFORMS, type PlatformId } from "../constants/platforms"

export interface DetectedUrl {
  platformId: PlatformId
  externalId?: string
  titleGuess?: string
}

const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "at",
  "by",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
])
const ROMAN = /^(ii|iii|iv|vi|vii|viii)$/

/** "two-sum" → "Two Sum", "kth-smallest-element-in-a-bst" → "Kth Smallest Element in a Bst". */
export function titleFromSlug(slug: string): string {
  const words = slug
    .trim()
    // GFG / Code360 slugs end with a numeric id: "kadanes-algorithm-1587115620", "reverse-list_920513".
    .replace(/[-_]\d{4,}$/, "")
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase())

  return words
    .map((w, i) => {
      if (ROMAN.test(w)) return w.toUpperCase()
      if (i > 0 && SMALL_WORDS.has(w)) return w
      return w.charAt(0).toUpperCase() + w.slice(1)
    })
    .join(" ")
}

function parseUrl(input: string): URL | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    return new URL(withScheme)
  } catch {
    return null
  }
}

function platformForHost(hostname: string): PlatformId {
  const host = hostname.toLowerCase()
  const match = PLATFORMS.find((p) => p.urlHosts.some((h) => host === h || host.endsWith(`.${h}`)))
  return match?.id ?? "other"
}

function decode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/** Segment right after the first occurrence of `marker`, if any. */
function after(segments: string[], marker: string): string | undefined {
  const i = segments.indexOf(marker)
  return i >= 0 ? segments[i + 1] : undefined
}

function codeforcesId(s: string[]): string | undefined {
  // /problemset/problem/1520/D · /contest/1520/problem/D · /gym/102000/problem/A
  // /problemset/gymProblem/102000/A
  let contest: string | undefined
  let index: string | undefined
  if ((s[0] === "problemset" && s[1] === "problem") || s[1] === "gymProblem") {
    contest = s[2]
    index = s[3]
  } else if ((s[0] === "contest" || s[0] === "gym") && s[2] === "problem") {
    contest = s[1]
    index = s[3]
  }
  if (!contest || !index || !/^\d+$/.test(contest) || !/^[a-z]\d?$/i.test(index)) return undefined
  return `${contest}${index.toUpperCase()}`
}

function bySlug(slug: string | undefined): Omit<DetectedUrl, "platformId"> {
  return slug ? { titleGuess: titleFromSlug(slug) } : {}
}

/** Platform, external id and a title guess from a problem URL. Never throws. */
export function detectFromUrl(input: string): DetectedUrl {
  const url = parseUrl(input)
  if (!url) return { platformId: "other" }

  const platformId = platformForHost(url.hostname)
  const s = url.pathname.split("/").filter(Boolean).map(decode)

  switch (platformId) {
    case "leetcode": {
      const slug = after(s, "problems")
      return slug
        ? { platformId, externalId: slug, titleGuess: titleFromSlug(slug) }
        : { platformId }
    }
    case "codeforces": {
      const externalId = codeforcesId(s)
      return externalId ? { platformId, externalId } : { platformId }
    }
    case "codechef": {
      const code = after(s, "problems")
      return code ? { platformId, externalId: code } : { platformId }
    }
    case "atcoder": {
      const task = s[0] === "contests" ? after(s, "tasks") : undefined
      return task ? { platformId, externalId: task } : { platformId }
    }
    case "cses": {
      const id = s[0] === "problemset" && (s[1] === "task" || s[1] === "view") ? s[2] : undefined
      return id && /^\d+$/.test(id) ? { platformId, externalId: id } : { platformId }
    }
    case "spoj": {
      const code = after(s, "problems")
      return code ? { platformId, externalId: code } : { platformId }
    }
    case "gfg":
    case "interviewbit":
    case "code360":
      return { platformId, ...bySlug(after(s, "problems")) }
    case "hackerrank":
      return { platformId, ...bySlug(after(s, "challenges")) }
    case "hackerearth":
      return { platformId, ...bySlug(s.includes("practice-problems") ? s.at(-1) : undefined) }
    case "other":
      return { platformId }
  }
}
