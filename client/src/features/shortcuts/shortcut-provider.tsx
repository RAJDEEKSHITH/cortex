import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { isModalOpen, isTypingTarget, eventToCombo } from "./match"
import {
  SHORTCUTS,
  type Shortcut,
  type ShortcutDef,
  type ShortcutId,
  type ShortcutScope,
} from "./registry"
import { ShortcutContext, type ShortcutHandler } from "./shortcut-context"

const SEQUENCE_TIMEOUT_MS = 1000

interface Registration {
  handler: { current: ShortcutHandler }
  order: number
}

const SINGLES: readonly Shortcut[] = SHORTCUTS.filter((s) => !("sequence" in s))
const SEQUENCES: readonly Shortcut[] = SHORTCUTS.filter((s) => "sequence" in s && s.sequence)
const SEQUENCE_STARTS = new Set<string>(SEQUENCES.map((s) => s.keys[0]))

function isAllowed(def: ShortcutDef, typing: boolean, modal: boolean): boolean {
  if (typing && !def.allowInInput) return false
  if (modal) {
    // The open dialog owns Escape (Base UI closes it); only dialog + allowInInput shortcuts run.
    if (def.id === "global.escape") return false
    return def.scope === "dialogs" || def.allowInInput === true
  }
  return true
}

export function ShortcutProvider({ children }: { children: ReactNode }) {
  const registrations = useRef(new Map<ShortcutId, Registration[]>())
  const counter = useRef(0)
  const pending = useRef<{ key: string; at: number } | null>(null)
  const [scopeStack, setScopeStack] = useState<{ token: number; scope: ShortcutScope }[]>([])

  const register = useCallback((id: ShortcutId, handler: { current: ShortcutHandler }) => {
    const entry: Registration = { handler, order: ++counter.current }
    const map = registrations.current
    map.set(id, [...(map.get(id) ?? []), entry])
    return () => {
      const next = (map.get(id) ?? []).filter((r) => r !== entry)
      if (next.length) map.set(id, next)
      else map.delete(id)
    }
  }, [])

  const pushScope = useCallback((scope: ShortcutScope) => {
    const token = ++counter.current
    setScopeStack((stack) => [...stack, { token, scope }])
    return () => setScopeStack((stack) => stack.filter((s) => s.token !== token))
  }, [])

  useEffect(() => {
    // Latest registration wins when the same id is bound twice (e.g. nested pages).
    const topHandler = (id: ShortcutId) => registrations.current.get(id)?.at(-1)

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return
      const combo = eventToCombo(event)
      if (!combo) return

      const typing = isTypingTarget(event.target)
      const modal = isModalOpen()
      const prev = pending.current
      pending.current = null

      const run = (reg: Registration) => {
        event.preventDefault()
        reg.handler.current(event)
      }

      if (prev && event.timeStamp - prev.at <= SEQUENCE_TIMEOUT_MS) {
        for (const def of SEQUENCES) {
          if (def.keys[0] !== prev.key || def.keys[1] !== combo) continue
          const reg = topHandler(def.id)
          if (reg && isAllowed(def, typing, modal)) return run(reg)
        }
      }

      let best: Registration | null = null
      for (const def of SINGLES) {
        if (!(def.keys as readonly string[]).includes(combo) || !isAllowed(def, typing, modal))
          continue
        const reg = topHandler(def.id)
        if (reg && (!best || reg.order > best.order)) best = reg
      }
      if (best) return run(best)

      if (!typing && !modal && !event.repeat && SEQUENCE_STARTS.has(combo)) {
        pending.current = { key: combo, at: event.timeStamp }
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const activeScopes = useMemo(() => scopeStack.map((s) => s.scope), [scopeStack])
  const value = useMemo(
    () => ({ register, pushScope, activeScopes }),
    [register, pushScope, activeScopes]
  )

  return <ShortcutContext.Provider value={value}>{children}</ShortcutContext.Provider>
}
