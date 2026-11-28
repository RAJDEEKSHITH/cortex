import { useCallback, useLayoutEffect, useRef, useState } from "react"
import {
  closestCenter,
  closestCorners,
  KeyboardSensor,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import type { BoardResponse } from "@cortex/shared"
import { useMoveRevision } from "../hooks/use-revision"
import { isBoardColumn, locate, neighborsOf, placeCard, type CardLocation } from "./board-model"

interface DragState {
  /** Local copy of the board, rearranged live while the card crosses columns. */
  board: BoardResponse
  activeId: number
  origin: CardLocation
}

/** The dropped layout, shown until the optimistic cache update lands (no one-frame snap back). */
interface Settling {
  board: BoardResponse
  base: BoardResponse
}

// Enter belongs to "open problem" (§9.9), so the keyboard sensor picks up / drops with Space.
const KEYBOARD_CODES = { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] }

/** Multi-column sortable state for the board (dnd-kit), with the optimistic move on drop. */
export function useBoardDnd(data: BoardResponse | undefined) {
  const move = useMoveRevision()
  const [drag, setDrag] = useState<DragState | null>(null)
  const [settling, setSettling] = useState<Settling | null>(null)
  const view = drag?.board ?? (settling && settling.base === data ? settling.board : data)

  const viewRef = useRef(view)
  useLayoutEffect(() => {
    viewRef.current = view
  })

  const sensors = useSensors(
    // A small distance keeps a click a click (open the problem).
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: KEYBOARD_CODES,
    })
  )

  // Pointer: the column under the pointer decides, then the closest card in it — so gaps between
  // cards never fall through to "end of column". Keyboard (no pointer): closest corners.
  const collisionDetection = useCallback<CollisionDetection>((args) => {
    const board = viewRef.current
    const columnHit = pointerWithin(args).find((hit) => isBoardColumn(hit.id))
    if (!board || !columnHit || !isBoardColumn(columnHit.id)) return closestCorners(args)
    const ids = new Set<UniqueIdentifier>(board[columnHit.id].map((card) => card.id))
    const cards = args.droppableContainers.filter((c) => ids.has(c.id))
    return cards.length > 0 ? closestCenter({ ...args, droppableContainers: cards }) : [columnHit]
  }, [])

  function onDragStart({ active }: DragStartEvent) {
    const board = viewRef.current
    const id = Number(active.id)
    const origin = board ? locate(board, id) : null
    if (!board || !origin) return
    setSettling(null)
    setDrag({ board, activeId: id, origin })
  }

  // Crossing into another column moves the card there right away, so that column makes room.
  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const translated = active.rect.current.translated
    const below = translated !== null && translated.top > over.rect.top + over.rect.height / 2
    setDrag((d) => {
      if (!d) return d
      const from = locate(d.board, d.activeId)
      const overColumn = isBoardColumn(over.id) ? over.id : locate(d.board, Number(over.id))?.column
      if (!from || !overColumn || overColumn === from.column) return d
      const target = d.board[overColumn]
      const overIndex = target.findIndex((card) => card.id === Number(over.id))
      const index = overIndex < 0 ? target.length : overIndex + (below ? 1 : 0)
      return { ...d, board: placeCard(d.board, d.activeId, { column: overColumn, index }) }
    })
  }

  function onDragEnd({ over }: DragEndEvent) {
    const d = drag
    setDrag(null)
    if (!d) return

    let board = d.board
    const at = locate(board, d.activeId)
    if (!at) return
    if (over && !isBoardColumn(over.id) && Number(over.id) !== d.activeId) {
      const overIndex = board[at.column].findIndex((card) => card.id === Number(over.id))
      if (overIndex >= 0) {
        board = { ...board, [at.column]: arrayMove(board[at.column], at.index, overIndex) }
      }
    }

    const final = locate(board, d.activeId)
    if (!final || (final.column === d.origin.column && final.index === d.origin.index)) return
    if (data) setSettling({ board, base: data })
    move.mutate(
      { problemId: d.activeId, status: final.column, ...neighborsOf(board, final) },
      { onSettled: () => setSettling(null) }
    )
  }

  const activeAt = drag && view ? locate(view, drag.activeId) : null

  return {
    view,
    sensors,
    collisionDetection,
    /** Where the dragged card currently is (overlay content + highlighted column). */
    active: activeAt && view ? { card: view[activeAt.column][activeAt.index], ...activeAt } : null,
    handlers: { onDragStart, onDragOver, onDragEnd, onDragCancel: () => setDrag(null) },
  }
}
