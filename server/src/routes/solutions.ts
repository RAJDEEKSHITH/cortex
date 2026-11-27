import {
  idParamsSchema,
  solutionCreateInputSchema,
  solutionOrderInputSchema,
  solutionPatchInputSchema,
} from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import {
  createSolution,
  deleteSolution,
  patchSolution,
  reorderSolutions,
} from "../services/solutions"

export function solutionsRouter(db: Db): Router {
  const r = Router()

  r.post(
    "/problems/:id/solutions",
    validate({ params: idParamsSchema, body: solutionCreateInputSchema }),
    (req, res) => {
      res.status(201).json(createSolution(db, req.params.id, req.body))
    }
  )

  r.put(
    "/problems/:id/solutions/order",
    validate({ params: idParamsSchema, body: solutionOrderInputSchema }),
    (req, res) => {
      res.json(reorderSolutions(db, req.params.id, req.body.ids))
    }
  )

  r.patch(
    "/solutions/:id",
    validate({ params: idParamsSchema, body: solutionPatchInputSchema }),
    (req, res) => {
      res.json(patchSolution(db, req.params.id, req.body))
    }
  )

  r.delete("/solutions/:id", validate({ params: idParamsSchema }), (req, res) => {
    deleteSolution(db, req.params.id)
    res.status(204).end()
  })

  return r
}
