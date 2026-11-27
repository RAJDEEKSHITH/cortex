import { attemptCreateInputSchema, attemptPatchInputSchema, idParamsSchema } from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import { createAttempt, deleteAttempt, patchAttempt } from "../services/attempts"

export function attemptsRouter(db: Db): Router {
  const r = Router()

  r.post(
    "/problems/:id/attempts",
    validate({ params: idParamsSchema, body: attemptCreateInputSchema }),
    (req, res) => {
      res.status(201).json(createAttempt(db, req.params.id, req.body))
    }
  )

  r.patch(
    "/attempts/:id",
    validate({ params: idParamsSchema, body: attemptPatchInputSchema }),
    (req, res) => {
      res.json(patchAttempt(db, req.params.id, req.body))
    }
  )

  r.delete("/attempts/:id", validate({ params: idParamsSchema }), (req, res) => {
    deleteAttempt(db, req.params.id)
    res.status(204).end()
  })

  return r
}
