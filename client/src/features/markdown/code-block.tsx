import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useHighlightedHtml } from "./use-highlighted-html"

const LANG_LABELS: Record<string, string> = {
  cpp: "C++",
  "c++": "C++",
  c: "C",
  py: "Python",
  python: "Python",
  java: "Java",
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  sh: "Shell",
  bash: "Shell",
  shell: "Shell",
  json: "JSON",
  md: "Markdown",
  markdown: "Markdown",
}

interface CodeBlockProps {
  code: string
  lang: string
}

/** Fenced code: language label, Copy button, Shiki highlighting (plain text until it loads). */
export function CodeBlock({ code, lang }: CodeBlockProps) {
  const html = useHighlightedHtml(code, lang)
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(code).then(
      () => {
        setCopied(true)
        toast.success("Copied")
        window.setTimeout(() => setCopied(false), 1500)
      },
      () => toast.error("Couldn't copy the code")
    )
  }

  return (
    <div className="code-block overflow-hidden rounded-lg bg-muted ring-1 ring-border/70">
      <div className="flex h-8 items-center justify-between border-b border-border/70 pr-1 pl-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {LANG_LABELS[lang] ?? (lang || "text")}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy code"
          className={cn(
            "inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
            copied && "text-easy hover:text-easy"
          )}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {html ? (
        <div className="code-block-body" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="code-block-body">
          <pre>
            <code>{code}</code>
          </pre>
        </div>
      )}
    </div>
  )
}
