// Two-level pattern list: category → pattern. Pattern id = "<category>/<pattern>".
// Order here is the display order everywhere (pickers, breakdown charts).
// prettier-ignore
export const PATTERN_CATEGORIES = [
  { id: "arrays", name: "Arrays & Hashing", patterns: [
    { id: "hashing", name: "Hashing / Frequency" },
    { id: "prefix-sum", name: "Prefix Sum" },
    { id: "difference-array", name: "Difference Array" },
    { id: "kadane", name: "Kadane's" },
    { id: "sorting", name: "Sorting-based" },
    { id: "matrix", name: "Matrix Traversal" },
    { id: "cyclic-sort", name: "Cyclic Sort" },
    { id: "dutch-flag", name: "Dutch National Flag" },
  ] },
  { id: "two-pointers", name: "Two Pointers", patterns: [
    { id: "opposite-ends", name: "Opposite Ends" },
    { id: "fast-slow", name: "Fast & Slow" },
    { id: "same-direction", name: "Same Direction / Partition" },
  ] },
  { id: "sliding-window", name: "Sliding Window", patterns: [
    { id: "fixed", name: "Fixed Size" },
    { id: "variable", name: "Variable Size" },
    { id: "with-count", name: "With Hashmap / Count" },
    { id: "monotonic-deque", name: "Monotonic Deque" },
  ] },
  { id: "binary-search", name: "Binary Search", patterns: [
    { id: "on-index", name: "On Index" },
    { id: "on-answer", name: "On Answer" },
    { id: "rotated", name: "Rotated Array" },
    { id: "2d", name: "2D / Matrix" },
    { id: "real", name: "On Real Values" },
  ] },
  { id: "stack-queue", name: "Stack & Queue", patterns: [
    { id: "simulation", name: "Stack Simulation" },
    { id: "monotonic-stack", name: "Monotonic Stack" },
    { id: "expression", name: "Expression Parsing" },
    { id: "deque", name: "Queue / Deque" },
  ] },
  { id: "linked-list", name: "Linked List", patterns: [
    { id: "reversal", name: "Reversal" },
    { id: "fast-slow", name: "Fast & Slow" },
    { id: "merge", name: "Merge" },
    { id: "dummy-node", name: "Dummy Node" },
  ] },
  { id: "trees", name: "Trees", patterns: [
    { id: "dfs", name: "DFS Traversal" },
    { id: "bfs", name: "BFS / Level Order" },
    { id: "bst", name: "BST Properties" },
    { id: "lca", name: "LCA" },
    { id: "diameter-paths", name: "Diameter / Path Sums" },
    { id: "construction", name: "Construction" },
    { id: "binary-lifting", name: "Binary Lifting" },
    { id: "euler-tour", name: "Euler Tour" },
    { id: "rerooting", name: "Rerooting" },
  ] },
  { id: "heap", name: "Heap", patterns: [
    { id: "top-k", name: "Top K" },
    { id: "k-way-merge", name: "K-way Merge" },
    { id: "two-heaps", name: "Two Heaps" },
    { id: "scheduling", name: "Scheduling" },
  ] },
  { id: "graphs", name: "Graphs", patterns: [
    { id: "bfs", name: "BFS" },
    { id: "dfs", name: "DFS" },
    { id: "multi-source-bfs", name: "Multi-source BFS" },
    { id: "0-1-bfs", name: "0-1 BFS" },
    { id: "grid", name: "Grid Graphs" },
    { id: "cycle-detection", name: "Cycle Detection" },
    { id: "bipartite", name: "Bipartite" },
    { id: "topo-sort", name: "Topological Sort" },
    { id: "dijkstra", name: "Dijkstra" },
    { id: "bellman-ford", name: "Bellman-Ford" },
    { id: "floyd-warshall", name: "Floyd-Warshall" },
    { id: "mst", name: "MST" },
    { id: "dsu", name: "DSU / Union-Find" },
    { id: "scc", name: "SCC" },
    { id: "bridges-ap", name: "Bridges & Articulation Points" },
    { id: "euler-path", name: "Euler Path" },
    { id: "functional-graph", name: "Functional Graph" },
  ] },
  { id: "dp", name: "Dynamic Programming", patterns: [
    { id: "1d", name: "1D DP" },
    { id: "2d-grid", name: "2D / Grid DP" },
    { id: "knapsack-01", name: "0/1 Knapsack" },
    { id: "knapsack-unbounded", name: "Unbounded Knapsack" },
    { id: "lis", name: "LIS" },
    { id: "lcs-edit", name: "LCS / Edit Distance" },
    { id: "interval", name: "Interval DP" },
    { id: "partition", name: "Partition DP" },
    { id: "strings", name: "DP on Strings" },
    { id: "subsequences", name: "DP on Subsequences" },
    { id: "trees", name: "DP on Trees" },
    { id: "bitmask", name: "Bitmask DP" },
    { id: "digit", name: "Digit DP" },
    { id: "state-machine", name: "State Machine (Stocks)" },
    { id: "probability", name: "Probability / Expected Value" },
    { id: "sos", name: "SOS DP" },
    { id: "optimizations", name: "DP Optimizations (CHT, D&C, Knuth)" },
  ] },
  { id: "greedy", name: "Greedy", patterns: [
    { id: "sorting", name: "Sort + Greedy" },
    { id: "intervals", name: "Interval Scheduling" },
    { id: "exchange", name: "Exchange Argument" },
    { id: "with-heap", name: "Greedy with Heap" },
  ] },
  { id: "backtracking", name: "Backtracking", patterns: [
    { id: "subsets", name: "Subsets" },
    { id: "permutations", name: "Permutations" },
    { id: "combinations", name: "Combinations" },
    { id: "constraint", name: "Constraint Search" },
    { id: "meet-in-middle", name: "Meet in the Middle" },
  ] },
  { id: "bits", name: "Bit Manipulation", patterns: [
    { id: "tricks", name: "Bit Tricks" },
    { id: "xor", name: "XOR Properties" },
    { id: "mask-enum", name: "Bitmask Enumeration" },
  ] },
  { id: "math", name: "Math & Number Theory", patterns: [
    { id: "gcd-lcm", name: "GCD / LCM" },
    { id: "sieve", name: "Sieve" },
    { id: "factorization", name: "Prime Factorization" },
    { id: "modular", name: "Modular Arithmetic" },
    { id: "mod-inverse", name: "Modular Inverse" },
    { id: "combinatorics", name: "Combinatorics" },
    { id: "inclusion-exclusion", name: "Inclusion–Exclusion" },
    { id: "binpow", name: "Fast Exponentiation" },
    { id: "matrix-expo", name: "Matrix Exponentiation" },
    { id: "divisors", name: "Divisors" },
    { id: "probability", name: "Probability" },
  ] },
  { id: "strings", name: "Strings", patterns: [
    { id: "hashing", name: "String Hashing" },
    { id: "kmp", name: "KMP / Prefix Function" },
    { id: "z-function", name: "Z-function" },
    { id: "trie", name: "Trie" },
    { id: "manacher", name: "Manacher" },
    { id: "suffix-array", name: "Suffix Array" },
    { id: "palindromes", name: "Palindromes" },
    { id: "parsing", name: "Parsing / Simulation" },
  ] },
  { id: "range", name: "Range Queries", patterns: [
    { id: "sparse-table", name: "Sparse Table" },
    { id: "fenwick", name: "Fenwick Tree" },
    { id: "segment-tree", name: "Segment Tree" },
    { id: "lazy-seg", name: "Lazy Segment Tree" },
    { id: "sqrt", name: "Sqrt Decomposition" },
    { id: "mo", name: "Mo's Algorithm" },
    { id: "coord-compress", name: "Coordinate Compression" },
  ] },
  { id: "geometry", name: "Geometry", patterns: [
    { id: "basics", name: "Basics" },
    { id: "convex-hull", name: "Convex Hull" },
    { id: "sweep-line", name: "Sweep Line" },
  ] },
  { id: "games", name: "Game Theory", patterns: [
    { id: "nim-grundy", name: "Nim / Grundy" },
    { id: "minimax", name: "Minimax" },
  ] },
  { id: "misc", name: "Misc", patterns: [
    { id: "implementation", name: "Implementation / Simulation" },
    { id: "constructive", name: "Constructive" },
    { id: "interactive", name: "Interactive" },
    { id: "design", name: "Design (Data Structure)" },
    { id: "ad-hoc", name: "Ad Hoc" },
    { id: "randomized", name: "Randomized" },
  ] },
] as const

type CategoryDef = (typeof PATTERN_CATEGORIES)[number]
type PatternIdOf<C> = C extends {
  id: infer Cat extends string
  patterns: readonly { id: infer P extends string }[]
}
  ? `${Cat}/${P}`
  : never

export type PatternCategoryId = CategoryDef["id"]
export type PatternId = PatternIdOf<CategoryDef>

export interface Pattern {
  id: PatternId
  /** Pattern name without its category, e.g. "Bitmask DP". */
  name: string
  categoryId: PatternCategoryId
}

export interface PatternCategory {
  id: PatternCategoryId
  name: string
  patternIds: readonly PatternId[]
}

const flatPatterns: Pattern[] = PATTERN_CATEGORIES.flatMap((c) =>
  c.patterns.map((p) => ({ id: `${c.id}/${p.id}` as PatternId, name: p.name, categoryId: c.id }))
)

export const PATTERN_IDS = flatPatterns.map((p) => p.id) as [PatternId, ...PatternId[]]
export const PATTERN_CATEGORY_IDS = PATTERN_CATEGORIES.map((c) => c.id) as [
  PatternCategoryId,
  ...PatternCategoryId[],
]

export const PATTERNS = Object.fromEntries(flatPatterns.map((p) => [p.id, p])) as Record<
  PatternId,
  Pattern
>

const categoryList: PatternCategory[] = PATTERN_CATEGORIES.map((c) => ({
  id: c.id,
  name: c.name,
  patternIds: PATTERN_IDS.filter((id) => PATTERNS[id].categoryId === c.id),
}))

export const PATTERN_CATEGORY_BY_ID = Object.fromEntries(
  categoryList.map((c) => [c.id, c])
) as Record<PatternCategoryId, PatternCategory>

const patternIdSet: ReadonlySet<string> = new Set(PATTERN_IDS)
const categoryIdSet: ReadonlySet<string> = new Set(PATTERN_CATEGORY_IDS)

export function isPatternId(value: string): value is PatternId {
  return patternIdSet.has(value)
}

export function isPatternCategoryId(value: string): value is PatternCategoryId {
  return categoryIdSet.has(value)
}

export function categoryOfPattern(id: PatternId): PatternCategoryId {
  return PATTERNS[id].categoryId
}
