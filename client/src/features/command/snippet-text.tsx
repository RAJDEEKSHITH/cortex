import { SNIPPET_MARK_END, SNIPPET_MARK_START } from "@cortex/shared"

/** Renders a search snippet with the server's hit marks as highlighted spans. */
export function SnippetText({ snippet }: { snippet: string }) {
  const parts = snippet.split(SNIPPET_MARK_START)
  return (
    <>
      {parts.map((part, i) => {
        if (i === 0) return <span key={i}>{part}</span>
        const [hit = "", rest = ""] = part.split(SNIPPET_MARK_END)
        return (
          <span key={i}>
            <mark className="rounded-[3px] bg-highlight/15 px-0.5 text-foreground">{hit}</mark>
            {rest}
          </span>
        )
      })}
    </>
  )
}
