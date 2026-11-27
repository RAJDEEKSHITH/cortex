// Fractional ordering for the revision board and todos (IMPLEMENTATION.md §7.2).
// Ascending position = top to bottom. Neighbors are taken *after* the drop:
// `before` = position of the item directly above, `after` = the item directly below.

/** Gaps smaller than this trigger a renormalize of the list. */
export const POSITION_EPSILON = 1e-6

export interface Neighbors {
  before: number | null
  after: number | null
}

export function positionBetween({ before, after }: Neighbors): number {
  if (before !== null && after !== null) return (before + after) / 2
  if (before !== null) return before + 1
  if (after !== null) return after - 1
  return 0
}

export function isTooClose(position: number, { before, after }: Neighbors): boolean {
  return (
    (before !== null && position - before < POSITION_EPSILON) ||
    (after !== null && after - position < POSITION_EPSILON)
  )
}

/**
 * Position for an item dropped between `neighbors`. When the gap is too small, `renormalize`
 * must rewrite the list as 0, 1, 2, … (in the same transaction) and return the neighbors' new
 * positions.
 */
export function placeBetween(neighbors: Neighbors, renormalize: () => Neighbors): number {
  const position = positionBetween(neighbors)
  if (!isTooClose(position, neighbors)) return position
  return positionBetween(renormalize())
}
