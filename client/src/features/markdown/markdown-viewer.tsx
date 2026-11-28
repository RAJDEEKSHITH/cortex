import "katex/dist/katex.min.css"
import { memo } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import rehypeKatex from "rehype-katex"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import { cn } from "@/lib/utils"
import { CodeBlock } from "./code-block"
import { fencedCode, withoutNode } from "./hast-text"

const REMARK = [remarkGfm, remarkMath]
const REHYPE = [rehypeKatex]

const COMPONENTS: Components = {
  pre: ({ node, children }) => {
    const fenced = fencedCode(node)
    return fenced ? <CodeBlock code={fenced.code} lang={fenced.lang} /> : <pre>{children}</pre>
  },
  a: (props) => {
    const external = props.href !== undefined && !props.href.startsWith("#")
    return (
      <a
        {...withoutNode(props)}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      />
    )
  },
  table: (props) => (
    <div className="markdown-table">
      <table {...withoutNode(props)} />
    </div>
  ),
}

interface MarkdownViewerProps {
  source: string
  className?: string
}

/** GFM + math + Shiki code blocks, typography from `.markdown` in index.css (§9.7). */
export const MarkdownViewer = memo(function MarkdownViewer({
  source,
  className,
}: MarkdownViewerProps) {
  return (
    <div className={cn("markdown", className)}>
      <ReactMarkdown remarkPlugins={REMARK} rehypePlugins={REHYPE} components={COMPONENTS}>
        {source}
      </ReactMarkdown>
    </div>
  )
})
