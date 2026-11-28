import {
  problemCreateInputSchema,
  problemListQuerySchema,
  problemPatchInputSchema,
  type ProblemCreateInput,
  SNIPPET_MARK_END,
  SNIPPET_MARK_START,
  solutionCreateInputSchema,
} from "@cortex/shared"
import { sql } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import type { Db } from "../src/db/client"
import { createProblem, deleteProblem, listProblems, patchProblem } from "../src/services/problems"
import {
  cleanSnippet,
  ensureSearchIndex,
  searchProblems,
  toMatchQuery,
} from "../src/services/search"
import { createSolution, deleteSolution, patchSolution } from "../src/services/solutions"
import { createTestDb } from "./test-db"

let db: Db

function add(input: Partial<ProblemCreateInput> & { title: string }): number {
  return createProblem(db, problemCreateInputSchema.parse({ platform: "leetcode", ...input })).id
}

const patch = (id: number, input: object) =>
  patchProblem(db, id, problemPatchInputSchema.parse(input))
const ids = (q: string) => searchProblems(db, q, 50).map((r) => r.id)
const listIds = (q: string) =>
  listProblems(db, problemListQuerySchema.parse({ q })).items.map((p) => p.id)

beforeEach(() => {
  db = createTestDb()
})

describe("toMatchQuery", () => {
  it("quotes every word as a prefix term", () => {
    expect(toMatchQuery("dijk  shortest-path")).toBe(`"dijk"* "shortest"* "path"*`)
  })

  it("treats FTS syntax as plain text", () => {
    expect(toMatchQuery(`"a" OR b* NEAR(c)`)).toBe(`"a"* "OR"* "b"* "NEAR"* "c"*`)
    expect(toMatchQuery("+-*()")).toBeNull()
  })
})

describe("cleanSnippet", () => {
  it("flattens markdown to one line of text", () => {
    const raw = "## Why `max`?\n\n- [ ] use **two** pointers\n```cpp\nint a_i = x*y;\n```\n> note"
    expect(cleanSnippet(raw)).toBe("Why max? use two pointers int a_i = x*y; note")
  })
})

describe("search index", () => {
  it("finds problems by title, key insight, notes and solutions, by prefix", () => {
    const a = add({ title: "Network Delay Time", keyInsight: "Run Dijkstra from k" })
    const b = add({ title: "Coin Change", notesMd: "Classic unbounded knapsack." })
    const c = add({ title: "Two Sum" })
    createSolution(
      db,
      c,
      solutionCreateInputSchema.parse({ title: "Hash map", bodyMd: "complement lookup" })
    )

    expect(ids("dijk")).toEqual([a])
    expect(ids("knaps")).toEqual([b])
    expect(ids("complement")).toEqual([c])
    expect(ids("hash")).toEqual([c])
    expect(ids("zzz")).toEqual([])
  })

  it("requires every word and ranks title hits first", () => {
    const inNotes = add({ title: "Some problem", notesMd: "uses a segment tree with lazy tags" })
    const inTitle = add({ title: "Segment Tree Range Sum" })
    expect(ids("segment tree")).toEqual([inTitle, inNotes])
    expect(ids("segment lazy")).toEqual([inNotes])
  })

  it("returns a marked snippet only for matches outside the title", () => {
    add({ title: "Edit Distance", notesMd: "dp over prefixes of both strings" })
    const [byTitle] = searchProblems(db, "edit", 5)
    expect(byTitle?.snippet).toBe("")
    const [byNotes] = searchProblems(db, "prefix", 5)
    expect(byNotes?.snippet).toContain(`${SNIPPET_MARK_START}prefixes${SNIPPET_MARK_END}`)
  })

  it("follows problem and solution edits and deletes", () => {
    const id = add({ title: "Old title" })
    patch(id, { notesMd: "monotonic stack" })
    expect(ids("monotonic")).toEqual([id])
    patch(id, { title: "New title" })
    expect(ids("old")).toEqual([])
    expect(ids("new")).toEqual([id])

    const s = createSolution(db, id, solutionCreateInputSchema.parse({ title: "Greedy" }))
    expect(ids("greedy")).toEqual([id])
    patchSolution(db, s.id, { title: "Sweep line" })
    expect(ids("greedy")).toEqual([])
    expect(ids("sweep")).toEqual([id])
    deleteSolution(db, s.id)
    expect(ids("sweep")).toEqual([])

    deleteProblem(db, id)
    expect(ids("monotonic")).toEqual([])
  })

  it("rebuilds on startup when the index is out of step", () => {
    const id = add({ title: "Kth Largest", notesMd: "heap of size k" })
    db.run(sql`delete from problems_fts`)
    expect(ids("heap")).toEqual([])
    ensureSearchIndex(db)
    expect(ids("heap")).toEqual([id])
  })
})

describe("problems list q", () => {
  it("uses full text from two characters and keeps substring title matches", () => {
    const notes = add({ title: "Alpha", notesMd: "binary search on answer" })
    const title = add({ title: "TwoSum" })
    expect(listIds("binary")).toEqual([notes])
    expect(listIds("sum")).toEqual([title])
    expect(listIds("s")).toEqual([title])
    expect(listIds("lph")).toEqual([notes])
  })

  it("counts full-text matches in total", () => {
    add({ title: "A", notesMd: "bitmask dp" })
    add({ title: "B", keyInsight: "bitmask over subsets" })
    const res = listProblems(db, problemListQuerySchema.parse({ q: "bitmask" }))
    expect(res.total).toBe(2)
  })
})
