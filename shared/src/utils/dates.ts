import {
  addDays as addDaysToDate,
  differenceInCalendarDays,
  format,
  isValid,
  parse,
} from "date-fns"
import { WINDOW_DAYS, type StatsWindow } from "../constants/windows"

// Day-level dates are local "YYYY-MM-DD" strings. Never derive them with toISOString(): that is UTC
// and returns yesterday's date in IST before 05:30.

export type DateStr = string

export interface DateRange {
  from: DateStr
  to: DateStr
}

const DATE_FORMAT = "yyyy-MM-dd"
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function toLocalDate(date: Date): DateStr {
  return format(date, DATE_FORMAT)
}

export function todayLocal(): DateStr {
  return toLocalDate(new Date())
}

/** Strict check: right shape and a real calendar day (rejects 2026-02-30). */
export function isValidDateStr(value: string): boolean {
  if (!DATE_RE.test(value)) return false
  const date = parse(value, DATE_FORMAT, new Date())
  return isValid(date) && toLocalDate(date) === value
}

/** Local midnight of a date string. Throws on invalid input — validate first. */
export function parseDateStr(value: DateStr): Date {
  if (!isValidDateStr(value)) throw new RangeError(`Invalid date string: "${value}"`)
  return parse(value, DATE_FORMAT, new Date())
}

export function addDays(value: DateStr, days: number): DateStr {
  return toLocalDate(addDaysToDate(parseDateStr(value), days))
}

/** Calendar days from `a` to `b` (positive when `b` is later). */
export function daysBetween(a: DateStr, b: DateStr): number {
  return differenceInCalendarDays(parseDateStr(b), parseDateStr(a))
}

/** Inclusive range ending today; `null` for `all`. */
export function windowRange(window: StatsWindow, today: DateStr): DateRange | null {
  if (window === "all") return null
  return { from: addDays(today, -(WINDOW_DAYS[window] - 1)), to: today }
}

/** The equal-length range directly before `windowRange(window, today)`; `null` for `all`. */
export function previousWindowRange(window: StatsWindow, today: DateStr): DateRange | null {
  const current = windowRange(window, today)
  if (!current) return null
  const length = daysBetween(current.from, current.to) + 1
  const to = addDays(current.from, -1)
  return { from: addDays(to, -(length - 1)), to }
}

/** Every date from `from` to `to`, inclusive, in order. */
export function eachDate(range: DateRange): DateStr[] {
  const out: DateStr[] = []
  const days = daysBetween(range.from, range.to)
  for (let i = 0; i <= days; i++) out.push(addDays(range.from, i))
  return out
}

/** Local date of an ISO timestamp (e.g. `createdAt`). */
export function localDateOfIso(iso: string): DateStr {
  return toLocalDate(new Date(iso))
}
