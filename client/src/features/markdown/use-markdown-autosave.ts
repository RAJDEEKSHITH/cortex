import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type SaveStatus = "saved" | "unsaved" | "saving" | "error"

const AUTOSAVE_DELAY_MS = 1200

/**
 * Markdown draft with autosave 1.2s after the last keystroke (§9.6, §9.11). Saves are chained so
 * they reach the server in order; `flush()` saves now and resolves to whether everything is stored.
 * `save` must reject on failure (a mutation's `mutateAsync`); the latest one is always used.
 */
export function useMarkdownAutosave(save: (value: string) => Promise<unknown>, initial: string) {
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [inFlight, setInFlight] = useState(0)
  const [failed, setFailed] = useState(false)

  const saveRef = useRef(save)
  const latest = useRef(initial)
  const savedRef = useRef(initial)
  const chain = useRef<Promise<boolean>>(Promise.resolve(true))
  const timer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    saveRef.current = save
  })

  const flush = useCallback((): Promise<boolean> => {
    window.clearTimeout(timer.current)
    chain.current = chain.current.then(async () => {
      const value = latest.current
      if (value === savedRef.current) return true
      setInFlight((n) => n + 1)
      try {
        await saveRef.current(value)
        savedRef.current = value
        setSaved(value)
        setFailed(false)
        return latest.current === value
      } catch {
        setFailed(true)
        return false
      } finally {
        setInFlight((n) => n - 1)
      }
    })
    return chain.current
  }, [])

  const onChange = useCallback(
    (value: string) => {
      latest.current = value
      setDraft(value)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS)
    },
    [flush]
  )

  // Leaving the page with a pending change still saves it.
  useEffect(
    () => () => {
      if (latest.current !== savedRef.current) void flush()
    },
    [flush]
  )

  const dirty = draft !== saved
  const status: SaveStatus =
    inFlight > 0 ? "saving" : failed && dirty ? "error" : dirty ? "unsaved" : "saved"

  return { draft, onChange, flush, dirty, status }
}

export type MarkdownAutosave = ReturnType<typeof useMarkdownAutosave>
