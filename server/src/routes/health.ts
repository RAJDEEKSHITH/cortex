import { Router } from "express"
import type { Health } from "@cortex/shared"
import { env } from "../env"

export const healthRouter = Router()

healthRouter.get("/", (_req, res) => {
  const body: Health = { ok: true, version: env.version, dbPath: env.dbPath }
  res.json(body)
})
