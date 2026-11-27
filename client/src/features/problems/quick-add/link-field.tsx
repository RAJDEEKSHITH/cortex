import type { ChangeEvent } from "react"
import { Link } from "react-router-dom"
import { CircleAlert, Link2 } from "lucide-react"
import { FormField } from "@/components/common/form-field"
import { Input } from "@/components/ui/input"
import { useCheckUrl } from "../hooks/use-problems"

interface LinkFieldProps {
  value: string
  onChange: (value: string) => void
  /** Run URL detection (on paste and on blur). */
  onDetect: (value: string) => void
  /** The URL the duplicate check runs for (set by detection, not on every keystroke). */
  checkedUrl: string
  /** Id from a 409 on save, when the check hadn't caught it. */
  duplicateId: number | null
  onOpenExisting: () => void
  error?: string
}

function isPaste(event: ChangeEvent<HTMLInputElement>): boolean {
  const native = event.nativeEvent
  return native instanceof InputEvent && native.inputType === "insertFromPaste"
}

export function LinkField({
  value,
  onChange,
  onDetect,
  checkedUrl,
  duplicateId,
  onOpenExisting,
  error,
}: LinkFieldProps) {
  const check = useCheckUrl(checkedUrl)
  const existingId = duplicateId ?? (check.data?.exists ? check.data.id : undefined)

  return (
    <FormField label="Link" htmlFor="qa-url" error={error}>
      <div className="relative">
        <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="qa-url"
          autoFocus
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste a problem link — leetcode.com/problems/two-sum"
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            if (isPaste(e)) onDetect(e.target.value)
          }}
          onBlur={(e) => onDetect(e.target.value)}
          aria-invalid={existingId !== undefined || error !== undefined || undefined}
          className="h-9 pl-8"
        />
      </div>
      {existingId !== undefined && (
        <p className="flex items-center gap-1.5 text-xs text-medium motion-safe:animate-in motion-safe:fade-in-0">
          <CircleAlert className="size-3.5" />
          Already logged —
          <Link
            to={`/problems/${existingId}`}
            onClick={onOpenExisting}
            className="font-medium underline-offset-4 hover:underline"
          >
            Open
          </Link>
        </p>
      )}
    </FormField>
  )
}
