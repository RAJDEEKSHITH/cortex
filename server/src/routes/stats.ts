import { heatmapQuerySchema, recentQuerySchema, statsQuerySchema, todayLocal } from "@cortex/shared"
import { Router } from "express"
import type { Db } from "../db/client"
import { validate } from "../middleware/validate"
import {
  breakdown,
  heatmap,
  recentAttempts,
  statsSummary,
  topMistakes,
  weakPatterns,
} from "../services/stats"

export function statsRouter(db: Db): Router {
  const r = Router()

  r.get("/stats/summary", validate({ query: statsQuerySchema }), (req, res) => {
    res.json(statsSummary(db, req.query, todayLocal()))
  })

  r.get("/stats/heatmap", validate({ query: heatmapQuerySchema }), (req, res) => {
    res.json(heatmap(db, req.query, todayLocal()))
  })

  r.get("/stats/breakdown", validate({ query: statsQuerySchema }), (req, res) => {
    res.json(breakdown(db, req.query, todayLocal()))
  })

  r.get("/stats/mistakes", validate({ query: statsQuerySchema }), (req, res) => {
    res.json(topMistakes(db, req.query, todayLocal()))
  })

  r.get("/stats/weak-patterns", (_req, res) => {
    res.json(weakPatterns(db))
  })

  r.get("/stats/recent", validate({ query: recentQuerySchema }), (req, res) => {
    res.json(recentAttempts(db, req.query.limit))
  })

  return r
}
