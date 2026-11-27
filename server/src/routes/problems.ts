import {
  checkUrlQuerySchema,
  idParamsSchema,
  problemCreateInputSchema,
  problemListQuerySchema,
  problemPatchInputSchema,
} from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import {
  checkUrl,
  createProblem,
  deleteProblem,
  getProblemDetail,
  listProblems,
  listTags,
  patchProblem,
} from "../services/problems"

export function problemsRouter(db: Db): Router {
  const r = Router()

  r.get("/problems", validate({ query: problemListQuerySchema }), (req, res) => {
    res.json(listProblems(db, req.query))
  })

  // Before `/problems/:id` so "check-url" isn't read as an id.
  r.get("/problems/check-url", validate({ query: checkUrlQuerySchema }), (req, res) => {
    res.json(checkUrl(db, req.query.url))
  })

  r.post("/problems", validate({ body: problemCreateInputSchema }), (req, res) => {
    res.status(201).json(createProblem(db, req.body))
  })

  r.get("/problems/:id", validate({ params: idParamsSchema }), (req, res) => {
    res.json(getProblemDetail(db, req.params.id))
  })

  r.patch(
    "/problems/:id",
    validate({ params: idParamsSchema, body: problemPatchInputSchema }),
    (req, res) => {
      res.json(patchProblem(db, req.params.id, req.body))
    }
  )

  r.delete("/problems/:id", validate({ params: idParamsSchema }), (req, res) => {
    deleteProblem(db, req.params.id)
    res.status(204).end()
  })

  r.get("/tags", (_req, res) => {
    res.json(listTags(db))
  })

  return r
}
