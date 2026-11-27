import { describe, expect, it } from "vitest"
import {
  addDays,
  daysBetween,
  eachDate,
  isValidDateStr,
  previousWindowRange,
  toLocalDate,
  windowRange,
} from "../src/utils/dates"
import { formatRelative } from "../src/utils/format"
import { heatmapLevel } from "../src/constants/heatmap"
import { ratingBucketOf } from "../src/constants/enums"

describe("addDays", () => {
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01")
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28")
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29")
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31")
    expect(addDays("2026-11-27", -364)).toBe("2025-11-28")
  })
})

describe("daysBetween", () => {
  it("counts calendar days", () => {
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3)
    expect(daysBetween("2027-01-02", "2026-12-30")).toBe(-3)
    expect(daysBetween("2026-11-27", "2026-11-27")).toBe(0)
  })
})

describe("windowRange", () => {
  it("is inclusive of today", () => {
    expect(windowRange("today", "2026-11-27")).toEqual({ from: "2026-11-27", to: "2026-11-27" })
    expect(windowRange("7d", "2026-11-27")).toEqual({ from: "2026-11-21", to: "2026-11-27" })
  })

  it("crosses month and year boundaries", () => {
    expect(windowRange("7d", "2027-01-03")).toEqual({ from: "2026-12-28", to: "2027-01-03" })
    expect(windowRange("30d", "2026-03-01")).toEqual({ from: "2026-01-31", to: "2026-03-01" })
    expect(windowRange("90d", "2026-02-15")).toEqual({ from: "2025-11-18", to: "2026-02-15" })
    expect(windowRange("1y", "2026-11-27")).toEqual({ from: "2025-11-28", to: "2026-11-27" })
  })

  it("is null for all time", () => {
    expect(windowRange("all", "2026-11-27")).toBeNull()
  })

  it("previous window has the same length and ends the day before", () => {
    expect(previousWindowRange("7d", "2027-01-03")).toEqual({
      from: "2026-12-21",
      to: "2026-12-27",
    })
    expect(previousWindowRange("today", "2026-01-01")).toEqual({
      from: "2025-12-31",
      to: "2025-12-31",
    })
    expect(previousWindowRange("all", "2026-01-01")).toBeNull()
  })

  it("eachDate lists every day of a range", () => {
    expect(eachDate({ from: "2026-12-30", to: "2027-01-02" })).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ])
  })
})

describe("isValidDateStr / toLocalDate", () => {
  it("accepts real days only", () => {
    expect(isValidDateStr("2024-02-29")).toBe(true)
    expect(isValidDateStr("2026-02-29")).toBe(false)
    expect(isValidDateStr("2026-13-01")).toBe(false)
    expect(isValidDateStr("2026-1-01")).toBe(false)
    expect(isValidDateStr("")).toBe(false)
  })

  it("uses the local calendar day, not UTC", () => {
    // 00:30 local is still "today" locally even where UTC is on the previous day (e.g. IST).
    expect(toLocalDate(new Date(2026, 10, 27, 0, 30))).toBe("2026-11-27")
  })
})

describe("formatRelative", () => {
  it.each([
    ["2026-11-27", "today"],
    ["2026-11-26", "yesterday"],
    ["2026-11-24", "3d ago"],
    ["2026-11-13", "2w ago"],
    ["2026-03-04", "Mar 4"],
    ["2025-03-04", "Mar 4, 2025"],
  ])("%s → %s", (date, expected) => {
    expect(formatRelative(date, "2026-11-27")).toBe(expected)
  })
})

describe("small lookups", () => {
  it("heatmap levels", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 40].map(heatmapLevel)).toEqual([0, 1, 2, 2, 3, 3, 4, 4])
  })

  it("rating buckets", () => {
    expect(ratingBucketOf(800)).toBe("lt1000")
    expect(ratingBucketOf(1199)).toBe("1000")
    expect(ratingBucketOf(1200)).toBe("1200")
    expect(ratingBucketOf(3500)).toBe("2400plus")
  })
})
