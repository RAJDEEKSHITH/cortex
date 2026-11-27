import { MutationCache, QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { errorMessage } from "./api"

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Toast title on failure, e.g. "Couldn't star problem"; the error message becomes the body. */
      errorTitle?: string
      /** `false` when the caller shows the error itself (inline form errors). */
      errorToast?: boolean
    }
  }
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: 1,
      },
    },
    // One place for "toast on mutation errors" so no mutation fails silently.
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        const meta = mutation.meta
        if (meta?.errorToast === false) return
        const message = errorMessage(error)
        if (meta?.errorTitle) toast.error(meta.errorTitle, { description: message })
        else toast.error(message)
      },
    }),
  })
}
