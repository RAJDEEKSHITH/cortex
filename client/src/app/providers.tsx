import { useState, type ReactNode } from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ShortcutProvider } from "@/features/shortcuts/shortcut-provider"
import { createQueryClient } from "@/lib/query-client"
import { ThemeProvider } from "@/lib/theme"

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ShortcutProvider>
          <TooltipProvider delay={300}>
            {children}
            <Toaster position="bottom-right" />
          </TooltipProvider>
        </ShortcutProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
