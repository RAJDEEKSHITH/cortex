import { useQuery } from "@tanstack/react-query"
import type { Health } from "@cortex/shared"
import { api } from "@/lib/api"
import { qk } from "@/lib/query-keys"

export function useHealth() {
  return useQuery({
    queryKey: qk.health,
    queryFn: () => api.get<Health>("/health"),
  })
}
