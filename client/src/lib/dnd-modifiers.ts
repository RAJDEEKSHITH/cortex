import type { Modifier } from "@dnd-kit/core"

// Same as `@dnd-kit/modifiers`, without the extra dependency.

/** Solution tabs only move sideways. */
export const restrictToHorizontalAxis: Modifier = ({ transform }) => ({ ...transform, y: 0 })

/** Todo rows only move up and down. */
export const restrictToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 })
