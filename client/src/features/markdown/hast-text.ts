/** Minimal hast shapes (react-markdown passes `node` as hast). */
interface HastNode {
  type: string
  value?: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

export function hastText(node: HastNode): string {
  if (node.type === "text") return node.value ?? ""
  return (node.children ?? []).map(hastText).join("")
}

/** The `code` child of a fenced block's `pre`: its text and `language-x` class. */
export function fencedCode(pre: HastNode | undefined): { code: string; lang: string } | null {
  const code = pre?.children?.find((c) => c.type === "element" && c.tagName === "code")
  if (!code) return null
  const classes = code.properties?.className
  const langClass = Array.isArray(classes)
    ? classes.find((c): c is string => typeof c === "string" && c.startsWith("language-"))
    : undefined
  const text = hastText(code).replace(/\n$/, "")
  return { code: text, lang: langClass ? langClass.slice("language-".length).toLowerCase() : "" }
}

/** react-markdown passes the hast `node` to custom components; it must not reach the DOM. */
export function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const copy = { ...props }
  delete copy.node
  return copy
}
