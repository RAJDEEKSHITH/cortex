import { format } from "date-fns"
import { DIFFICULTY_LABEL_NAMES, type DifficultyLabel } from "../constants/enums"
import { PLATFORM_BY_ID, type PlatformId } from "../constants/platforms"
import { daysBetween, isValidDateStr, parseDateStr, todayLocal, type DateStr } from "./dates"

/** "today", "yesterday", "3d ago", "2w ago", then "Mar 4" (or "Mar 4, 2025" for other years). */
export function formatRelative(value: DateStr, today: DateStr = todayLocal()): string {
  if (!isValidDateStr(value)) return ""
  const days = daysBetween(value, today)
  if (days === 0) return "today"
  if (days === 1) return "yesterday"
  if (days > 1 && days < 7) return `${days}d ago`
  if (days >= 7 && days < 30) return `${Math.floor(days / 7)}w ago`
  const date = parseDateStr(value)
  const sameYear = value.slice(0, 4) === today.slice(0, 4)
  return format(date, sameYear ? "MMM d" : "MMM d, yyyy")
}

interface DifficultyFields {
  platform: PlatformId
  difficultyLabel: DifficultyLabel | null
  rating: number | null
}

/** Difficulty in the platform's own terms ("Medium" / "1600"); falls back to the other field. */
export function difficultyText(problem: DifficultyFields): string {
  const label = problem.difficultyLabel ? DIFFICULTY_LABEL_NAMES[problem.difficultyLabel] : null
  const rating = problem.rating != null ? String(problem.rating) : null
  const preferRating = PLATFORM_BY_ID[problem.platform].difficultyKind === "rating"
  return (preferRating ? (rating ?? label) : (label ?? rating)) ?? ""
}

/** "n log n" → "O(n log n)"; already-wrapped bounds ("O(n)", "Θ(n²)", "amortized O(1)") stay as typed. */
export function formatComplexity(value: string): string {
  const trimmed = value.trim()
  if (trimmed === "") return ""
  return /[OΘΩoθω]\(/.test(trimmed) ? trimmed : `O(${trimmed})`
}
