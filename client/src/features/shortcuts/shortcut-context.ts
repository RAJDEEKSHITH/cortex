import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react"
import type { ShortcutId, ShortcutScope } from "./registry"

export type ShortcutHandler = (event: KeyboardEvent) => void

export interface ShortcutContextValue {
  register: (id: ShortcutId, handler: { current: ShortcutHandler }) => () => void
  pushScope: (scope: ShortcutScope) => () => void
  /** Page scopes currently mounted, innermost last (used by the `?` overlay). */
  activeScopes: ShortcutScope[]
}

export const ShortcutContext = createContext<ShortcutContextValue | null>(null)

function useShortcutContext(): ShortcutContextValue {
  const ctx = useContext(ShortcutContext)
  if (!ctx) throw new Error("Shortcut hooks must be used inside <ShortcutProvider>")
  return ctx
}

/** Binds a handler to a registry shortcut while the component is mounted (and `enabled`). */
export function useShortcut(
  id: ShortcutId,
  handler: ShortcutHandler,
  { enabled = true }: { enabled?: boolean } = {}
) {
  const { register } = useShortcutContext()
  const ref = useRef(handler)

  useLayoutEffect(() => {
    ref.current = handler
  })

  useEffect(() => {
    if (!enabled) return
    return register(id, ref)
  }, [id, enabled, register])
}

/** Declares the page's shortcut scope (shown in the `?` overlay). */
export function useShortcutScope(scope: ShortcutScope) {
  const { pushScope } = useShortcutContext()
  useEffect(() => pushScope(scope), [scope, pushScope])
}

export function useActiveShortcutScopes(): ShortcutScope[] {
  return useShortcutContext().activeScopes
}
