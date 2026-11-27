import { boardQuerySchema, revisionMoveInputSchema } from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import { getBoard, moveCard } from "../services/revision"

export function revisionRouter(db: Db): Router {
  const r = Router()

  r.get("/revision/board", validate({ query: boardQuerySchema }), (req, res) => {
    res.json(getBoard(db, req.query))
  })

  r.post("/revision/move", validate({ body: revisionMoveInputSchema }), (req, res) => {
    res.json(moveCard(db, req.body))
  })

  return r
}
