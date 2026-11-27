import type { SeedTodo } from "./types"

// Active todos are listed top to bottom.
export const SEED_TODOS: SeedTodo[] = [
  { text: "Upsolve 1676G without recursion", problem: "White-Black Balanced Subtrees" },
  { text: "Re-solve Trapping Rain Water without looking at notes", problem: "Trapping Rain Water" },
  { text: "Read the cp-algorithms article on 0-1 BFS" },
  { text: "Do 5 binary-search-on-answer problems this week" },
  { text: "Write a DSU template with path compression + union by size", done: { ago: 3 } },
  { text: "Revise lazy propagation in segment trees", done: { ago: 9 } },
]
