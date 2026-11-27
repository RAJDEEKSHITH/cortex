import {
  idParamsSchema,
  todoCreateInputSchema,
  todoListQuerySchema,
  todoMoveInputSchema,
  todoPatchInputSchema,
} from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import { createTodo, deleteTodo, listTodos, moveTodo, patchTodo } from "../services/todos"

export function todosRouter(db: Db): Router {
  const r = Router()

  r.get("/todos", validate({ query: todoListQuerySchema }), (req, res) => {
    res.json(listTodos(db, req.query))
  })

  r.post("/todos", validate({ body: todoCreateInputSchema }), (req, res) => {
    res.status(201).json(createTodo(db, req.body))
  })

  // Before `/todos/:id`.
  r.post("/todos/move", validate({ body: todoMoveInputSchema }), (req, res) => {
    res.json(moveTodo(db, req.body))
  })

  r.patch(
    "/todos/:id",
    validate({ params: idParamsSchema, body: todoPatchInputSchema }),
    (req, res) => {
      res.json(patchTodo(db, req.params.id, req.body))
    }
  )

  r.delete("/todos/:id", validate({ params: idParamsSchema }), (req, res) => {
    deleteTodo(db, req.params.id)
    res.status(204).end()
  })

  return r
}
