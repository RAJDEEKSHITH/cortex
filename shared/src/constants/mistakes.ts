// Fixed mistake categories, grouped for the picker. Free text lives on the attempt itself.
// prettier-ignore
export const MISTAKE_GROUPS = [
  { id: "understanding", name: "Understanding", mistakes: [
    { id: "misread-problem", name: "Misread problem", description: "Solved a different problem than the one asked." },
    { id: "missed-constraint", name: "Missed a constraint", description: "Overlooked a bound or condition that changes the approach." },
    { id: "couldnt-find-approach", name: "Couldn't find approach", description: "No working idea within the time spent." },
    { id: "wrong-pattern", name: "Wrong pattern recognized", description: "Went down the wrong technique (e.g. greedy instead of DP)." },
    { id: "unproven-greedy", name: "Greedy without proof", description: "Trusted a greedy choice that turned out to be wrong." },
  ] },
  { id: "edge-cases", name: "Edge cases", mistakes: [
    { id: "missed-edge-case", name: "Missed edge case", description: "A special input broke an otherwise correct solution." },
    { id: "off-by-one", name: "Off-by-one", description: "Loop bounds, ranges or indices off by one." },
    { id: "index-base", name: "0 vs 1 indexing", description: "Mixed 0-based and 1-based indices." },
    { id: "empty-input", name: "Empty / n=1 input", description: "Didn't handle the smallest inputs." },
    { id: "no-reset", name: "Didn't reset between test cases", description: "Global state leaked from one test case into the next." },
  ] },
  { id: "overflow-math", name: "Overflow & math", mistakes: [
    { id: "overflow", name: "Integer overflow", description: "Needed long long / 64-bit arithmetic." },
    { id: "modulo", name: "Modulo mistake", description: "Forgot a mod, negative mod, or mod in the wrong place." },
    { id: "precision", name: "Floating precision", description: "Floating point error; needed integers or an epsilon." },
  ] },
  { id: "complexity", name: "Complexity", mistakes: [
    { id: "tle", name: "TLE — wrong complexity", description: "The approach was too slow for the constraints." },
    { id: "mle", name: "MLE", description: "Used too much memory." },
    { id: "slow-io", name: "Slow I/O", description: "Needed fast input/output." },
    { id: "recursion-depth", name: "Recursion depth / stack", description: "Recursion too deep; needed iteration or a bigger stack." },
  ] },
  { id: "dp", name: "DP", mistakes: [
    { id: "dp-state", name: "Wrong DP state", description: "The state didn't capture enough information." },
    { id: "dp-base", name: "Wrong base case", description: "Initial values of the DP were wrong." },
    { id: "dp-transition", name: "Wrong transition", description: "The recurrence between states was wrong." },
  ] },
  { id: "implementation", name: "Implementation", mistakes: [
    { id: "implementation-bug", name: "Implementation bug", description: "Right idea, buggy code." },
    { id: "wrong-ds", name: "Wrong data structure", description: "Picked a data structure that didn't fit." },
    { id: "infinite-loop", name: "Infinite loop", description: "A loop or recursion never terminated." },
    { id: "forgot-sort", name: "Forgot to sort", description: "The approach assumed sorted input." },
  ] },
] as const

type MistakeGroupDef = (typeof MISTAKE_GROUPS)[number]

export type MistakeGroupId = MistakeGroupDef["id"]
export type MistakeId = MistakeGroupDef["mistakes"][number]["id"]

export interface Mistake {
  id: MistakeId
  name: string
  description: string
  groupId: MistakeGroupId
}

const flatMistakes: Mistake[] = MISTAKE_GROUPS.flatMap((g) =>
  g.mistakes.map((m) => ({ id: m.id, name: m.name, description: m.description, groupId: g.id }))
)

export const MISTAKE_IDS = flatMistakes.map((m) => m.id) as [MistakeId, ...MistakeId[]]

export const MISTAKES = Object.fromEntries(flatMistakes.map((m) => [m.id, m])) as Record<
  MistakeId,
  Mistake
>
