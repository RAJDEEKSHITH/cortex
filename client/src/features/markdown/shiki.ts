import type { HighlighterCore } from "shiki/core"

// IMPLEMENTATION.md §4.7 / §9.7. Both themes are rendered at once as CSS variables
// (`--shiki-light` / `--shiki-dark`, picked in index.css), so switching theme never re-highlights.
const THEMES = { light: "github-light-default", dark: "github-dark-default" } as const

let highlighter: Promise<HighlighterCore> | null = null

/**
 * Created on first use; the JS regex engine avoids a wasm download. Grammars and themes are
 * imported one by one (not `shiki`) so the build ships only these, not a chunk per language.
 */
function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= Promise.all([import("shiki/core"), import("shiki/engine/javascript")]).then(
    ([core, engine]) =>
      core.createHighlighterCore({
        themes: [
          import("shiki/themes/github-light-default.mjs"),
          import("shiki/themes/github-dark-default.mjs"),
        ],
        langs: [
          import("shiki/langs/cpp.mjs"),
          import("shiki/langs/c.mjs"),
          import("shiki/langs/python.mjs"),
          import("shiki/langs/java.mjs"),
          import("shiki/langs/javascript.mjs"),
          import("shiki/langs/typescript.mjs"),
          import("shiki/langs/bash.mjs"),
          import("shiki/langs/json.mjs"),
          import("shiki/langs/markdown.mjs"),
        ],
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
