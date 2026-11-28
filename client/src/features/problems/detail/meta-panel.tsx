import type { ProblemDetail } from "@cortex/shared"
import { Separator } from "@/components/ui/separator"
import { MetaFacts } from "./meta-facts"
import { MetaPatterns } from "./meta-patterns"
import { MetaSource } from "./meta-source"
import { MetaTags } from "./meta-tags"
import { useProblemPatch } from "./use-problem-patch"

/** §9.6 right panel: editable patterns / tags / source, then read-only facts. */
export function MetaPanel({ problem }: { problem: ProblemDetail }) {
  const { save, pending } = useProblemPatch(problem.id)

  return (
    <aside
      aria-label="Problem details"
      className="space-y-4 rounded-xl border bg-card p-4 xl:sticky xl:top-20"
    >
      <MetaPatterns patterns={problem.patterns} save={save} pending={pending} />
      <MetaTags tags={problem.tags} save={save} pending={pending} />
      <MetaSource problem={problem} save={save} pending={pending} />
      <Separator />
      <MetaFacts problem={problem} />
    </aside>
  )
}
