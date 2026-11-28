import type { Modifier } from "@dnd-kit/core"

/** Tabs only move sideways (same as `@dnd-kit/modifiers`, without the extra dependency). */
export const restrictToHorizontalAxis: Modifier = ({ transform }) => ({ ...transform, y: 0 })
