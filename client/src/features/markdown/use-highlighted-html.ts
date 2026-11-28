import { useEffect, useState } from "react"
import { highlightToHtml } from "./shiki"

/** Shiki HTML for a code block, or null until the highlighter is ready (callers show plain text). */
export function useHighlightedHtml(code: string, lang: string): string | null {
  const [result, setResult] = useState<{ key: string; html: string } | null>(null)
  const key = `${lang}\u0000${code}`

  useEffect(() => {
    let cancelled = false
    highlightToHtml(code, lang).then(
      (html) => {
        if (!cancelled) setResult({ key, html })
      },
      () => {
        // Highlighting is cosmetic; the plain block stays.
      }
    )
    return () => {
      cancelled = true
    }
  }, [code, lang, key])

  // A stale result (code changed since) is dropped rather than shown.
  return result?.key === key ? result.html : null
}
