import { asc } from "drizzle-orm"
import { beforeEach, describe, expect, it } from "vitest"
import type { Db } from "../src/db/client"
import { todos } from "../src/db/schema"
import { isTooClose, placeBetween, POSITION_EPSILON, positionBetween } from "../src/lib/positions"
import { createTodo, listTodos, moveTodo } from "../src/services/todos"
import { createTestDb } from "./test-db"

describe("positionBetween", () => {
  it("follows the neighbor rules", () => {
    expect(positionBetween({ before: 1, after: 2 })).toBe(1.5)
    expect(positionBetween({ before: 3, after: null })).toBe(4)
    expect(positionBetween({ before: null, after: 3 })).toBe(2)
    expect(positionBetween({ before: null, after: null })).toBe(0)
  })

  it("flags gaps below epsilon on either side", () => {
    expect(isTooClose(1 + POSITION_EPSILON / 2, { before: 1, after: 2 })).toBe(true)
    expect(isTooClose(2 - POSITION_EPSILON / 2, { before: 1, after: 2 })).toBe(true)
    expect(isTooClose(1.5, { before: 1, after: 2 })).toBe(false)
  })
})

describe("placeBetween", () => {
  it("renormalizes only when the gap is too small", () => {
    let calls = 0
    const renormalize = () => {
      calls++
      return { before: 0, after: 1 }
    }
    expect(placeBetween({ before: 0, after: 1 }, renormalize)).toBe(0.5)
    expect(calls).toBe(0)
    expect(placeBetween({ before: 0, after: 1e-7 }, renormalize)).toBe(0.5)
    expect(calls).toBe(1)
  })
})

describe("moveTodo (fractional ordering on a real db)", () => {
  let db: Db
  const order = () => listTodos(db, { status: "active" }).map((t) => t.text)
  const idOf = (text: string) => {
    const todo = listTodos(db, { status: "active" }).find((t) => t.text === text)
    if (!todo) throw new Error(`no todo ${text}`)
    return todo.id
  }

  beforeEach(() => {
    db = createTestDb()
    // Created on top each time, so the list reads a, b, c, d, e.
    for (const text of ["e", "d", "c", "b", "a"]) createTodo(db, { text, problemId: null })
  })

  it("keeps a stable order across many moves and renormalizes tiny gaps", () => {
    const model = order()
    expect(model).toEqual(["a", "b", "c", "d", "e"])

    // Repeatedly drop the last item directly below the first one: the gap after "a" halves every
    // time, so it falls below epsilon after ~20 moves and the list must be renormalized.
    for (let i = 0; i < 60; i++) {
      const last = model.pop()
      const first = model[0]
      const second = model[1]
      if (!last || !first || !second) throw new Error("list too short")
      moveTodo(db, { id: idOf(last), beforeId: idOf(first), afterId: idOf(second) })
      model.splice(1, 0, last)
      expect(order()).toEqual(model)
    }

    const positions = db
      .select({ position: todos.position })
      .from(todos)
      .orderBy(asc(todos.position))
      .all()
      .map((r) => r.position)
    const gaps = positions.slice(1).map((p, i) => p - (positions[i] ?? 0))
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(POSITION_EPSILON)
    // Renormalize happened: without it the gap would be ~1/2^60.
    expect(Math.min(...gaps)).toBeGreaterThan(1e-3)
  })

  it("moves to the top and bottom with a single neighbor", () => {
    moveTodo(db, { id: idOf("c"), afterId: idOf("a") })
    expect(order()).toEqual(["c", "a", "b", "d", "e"])
    moveTodo(db, { id: idOf("a"), beforeId: idOf("e") })
    expect(order()).toEqual(["c", "b", "d", "e", "a"])
  })
})
