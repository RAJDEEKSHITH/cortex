import { searchQuerySchema } from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import { searchProblems } from "../services/search"

export function searchRouter(db: Db): Router {
  const r = Router()

  r.get("/search", validate({ query: searchQuerySchema }), (req, res) => {
    res.json(searchProblems(db, req.query.q, req.query.limit))
  })

  return r
}
