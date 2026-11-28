import { useCallback, useEffect, useRef, useState } from "react"
import { useUpdateProblem } from "../hooks/use-problem-mutations"

export type SaveStatus = "saved" | "unsaved" | "saving" | "error"

const AUTOSAVE_DELAY_MS = 1200

/**
 * Notes draft with autosave 1.2s after the last keystroke (§9.6). Saves are chained so they reach
 * the server in order; `flush()` saves now and resolves to whether everything is stored.
 * Lives at page level so switching tabs never loses or reloads a draft.
 */
export function useNotesAutosave(problemId: number, initial: string) {
  const update = useUpdateProblem()
  const mutateAsync = update.mutateAsync
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [inFlight, setInFlight] = useState(0)
  const [failed, setFailed] = useState(false)

  const latest = useRef(initial)
  const savedRef = useRef(initial)
  const chain = useRef<Promise<boolean>>(Promise.resolve(true))
  const timer = useRef<number | undefined>(undefined)

  const flush = useCallback((): Promise<boolean> => {
    window.clearTimeout(timer.current)
    chain.current = chain.current.then(async () => {
      const value = latest.current
      if (value === savedRef.current) return true
      setInFlight((n) => n + 1)
      try {
        await mutateAsync({ id: problemId, patch: { notesMd: value } })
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
  }, [mutateAsync, problemId])

  const onChange = useCallback(
    (value: string) => {
      latest.current = value
      setDraft(value)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS)
    },
    [flush]
  )

  // Leaving the page (or another problem) with a pending change still saves it.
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

export type NotesAutosave = ReturnType<typeof useNotesAutosave>
