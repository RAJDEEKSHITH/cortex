import type { ReactNode } from "react"
import { PLATFORM_BY_ID, type ProblemDetail } from "@cortex/shared"
import { DateText } from "@/components/common/date-text"
import { MetaSection } from "./meta-section"

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[13px]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right">{children}</dd>
    </div>
  )
}

const NOT_YET = <span className="text-muted-foreground">—</span>

/** Dates, attempt counters and the platform's own id. Read-only (all derived or set elsewhere). */
export function MetaFacts({ problem }: { problem: ProblemDetail }) {
  const revisions = problem.attempts.filter((a) => a.type === "revision").length
  const resolves = problem.attempts.filter((a) => a.type === "resolve").length
  const failures = problem.attempts.filter((a) => a.outcome === "failed").length
  const counters = [
    { label: "Revisions", value: revisions },
    { label: "Re-solves", value: resolves },
    { label: "Failures", value: failures },
  ]

  return (
    <>
      <MetaSection title="Activity">
        <dl className="grid grid-cols-3 gap-1.5">
          {counters.map(({ label, value }) => (
            <div key={label} className="rounded-lg bg-muted/60 px-2 py-1.5">
              <dt className="text-[11px] text-muted-foreground">{label}</dt>
              <dd className="text-base font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </MetaSection>

      <MetaSection title="Dates">
        <dl className="space-y-1.5">
          <Row label="First solved">
            {problem.firstSolvedOn ? <DateText value={problem.firstSolvedOn} /> : NOT_YET}
          </Row>
          <Row label="Last activity">
            {problem.lastActivityOn ? <DateText value={problem.lastActivityOn} /> : NOT_YET}
          </Row>
          <Row label="Added">
            <DateText value={problem.createdAt} />
          </Row>
        </dl>
      </MetaSection>

      <MetaSection title="Identifiers">
        <dl className="space-y-1.5">
          <Row label="Platform">{PLATFORM_BY_ID[problem.platform].name}</Row>
          <Row label="External ID">
            {problem.externalId ? (
              <span className="font-mono text-xs">{problem.externalId}</span>
            ) : (
              NOT_YET
            )}
          </Row>
        </dl>
      </MetaSection>
    </>
  )
}
