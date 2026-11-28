/**
 * Static palette entries (pages, actions) match when every typed word starts a word of the label
 * or a keyword — "new c" finds "New contest", "theme" finds "Switch to dark theme".
 */
export function matchesPaletteQuery(query: string, label: string, keywords: readonly string[]) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = [label, ...keywords]
    .join(" ")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
  return words.every((word) => haystack.some((h) => h.startsWith(word)))
}
