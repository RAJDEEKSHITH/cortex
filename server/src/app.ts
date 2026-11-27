import cors from "cors"
import express from "express"
import { env } from "./env"
import { healthRouter } from "./routes/health"

export function createApp() {
  const app = express()

  // The client normally goes through the Vite proxy (same origin); this only covers direct calls.
  app.use(cors({ origin: env.clientOrigin }))
  app.use(express.json({ limit: "5mb" }))

  app.use("/api/health", healthRouter)

  return app
}
