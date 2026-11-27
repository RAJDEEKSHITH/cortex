import {
  contestCreateInputSchema,
  contestListQuerySchema,
  contestPatchInputSchema,
  idParamsSchema,
  ratingHistoryQuerySchema,
} from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import {
  createContest,
  deleteContest,
  getContestDetail,
  listContests,
  patchContest,
  ratingHistory,
  upsolveQueue,
} from "../services/contests"

export function contestsRouter(db: Db): Router {
  const r = Router()

  r.get("/contests", validate({ query: contestListQuerySchema }), (req, res) => {
    res.json(listContests(db, req.query))
  })

  // Before `/contests/:id`.
  r.get("/contests/upsolve", (_req, res) => {
    res.json(upsolveQueue(db))
  })

  r.get("/contests/rating-history", validate({ query: ratingHistoryQuerySchema }), (req, res) => {
    res.json(ratingHistory(db, req.query))
  })

  r.post("/contests", validate({ body: contestCreateInputSchema }), (req, res) => {
    res.status(201).json(createContest(db, req.body))
  })

  r.get("/contests/:id", validate({ params: idParamsSchema }), (req, res) => {
    res.json(getContestDetail(db, req.params.id))
  })

  r.patch(
    "/contests/:id",
    validate({ params: idParamsSchema, body: contestPatchInputSchema }),
    (req, res) => {
      res.json(patchContest(db, req.params.id, req.body))
    }
  )

  r.delete("/contests/:id", validate({ params: idParamsSchema }), (req, res) => {
    deleteContest(db, req.params.id)
    res.status(204).end()
  })

  return r
}
