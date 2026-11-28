import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import "./index.css"
import { Providers } from "./app/providers"
import { prefetchPages } from "./app/route-imports"
import { router } from "./app/router"

const root = document.getElementById("root")
if (!root) throw new Error("Root element #root not found")

createRoot(root).render(
  <StrictMode>
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  </StrictMode>
)

prefetchPages()
