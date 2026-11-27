type QueryValue = string | number | boolean | readonly (string | number)[] | null | undefined

/**
 * `{ platform: ["leetcode", "cses"], starred: true, q: "" }` → `?platform=leetcode,cses&starred=true`.
 * Empty values are left out so the server applies its defaults. Matches the server's `csv()` parsing.
 */
export function toQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    if (Array.isArray(value)) {
      if (value.length > 0) search.set(key, value.join(","))
      continue
    }
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ""
}
