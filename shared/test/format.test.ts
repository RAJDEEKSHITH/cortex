import { describe, expect, it } from "vitest"
import { formatComplexity } from "../src/utils/format"

describe("formatComplexity", () => {
  it.each([
    ["", ""],
    ["  ", ""],
    ["n log n", "O(n log n)"],
    [" n ", "O(n)"],
    ["O(n^2)", "O(n^2)"],
    ["Θ(n)", "Θ(n)"],
    ["amortized O(1)", "amortized O(1)"],
  ])("%j → %j", (input, expected) => {
    expect(formatComplexity(input)).toBe(expected)
  })
})
