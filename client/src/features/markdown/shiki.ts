import type { Highlighter } from "shiki"

// IMPLEMENTATION.md §4.7 / §9.7. Both themes are rendered at once as CSS variables
// (`--shiki-light` / `--shiki-dark`, picked in index.css), so switching theme never re-highlights.
const THEMES = { light: "github-light-default", dark: "github-dark-default" } as const
const LANGS = [
  "cpp",
  "c",
  "python",
  "java",
  "javascript",
  "typescript",
  "bash",
  "json",
  "markdown",
] as const

let highlighter: Promise<Highlighter> | null = null

/** Created on first use (Shiki + grammars are lazy chunks); the JS regex engine avoids a wasm download. */
function getHighlighter(): Promise<Highlighter> {
  highlighter ??= Promise.all([import("shiki"), import("shiki/engine/javascript")]).then(
    ([shiki, engine]) =>
      shiki.createHighlighter({
        themes: [THEMES.light, THEMES.dark],
        langs: [...LANGS],
        engine: engine.createJavaScriptRegexEngine(),
      })
  )
  return highlighter
}

/** Highlighted `<pre>` HTML (Shiki escapes the code); unknown languages render as plain text. */
export async function highlightToHtml(code: string, lang: string): Promise<string> {
  const h = await getHighlighter()
  const known = h.getLoadedLanguages().includes(lang)
  return h.codeToHtml(code, { lang: known ? lang : "text", themes: THEMES, defaultColor: false })
}
