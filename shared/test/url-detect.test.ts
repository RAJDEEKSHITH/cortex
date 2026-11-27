import { describe, expect, it } from "vitest"
import { detectFromUrl, titleFromSlug } from "../src/utils/url-detect"

describe("detectFromUrl", () => {
  it.each([
    [
      "https://leetcode.com/problems/two-sum/",
      { platformId: "leetcode", externalId: "two-sum", titleGuess: "Two Sum" },
    ],
    [
      "https://leetcode.com/problems/jump-game-ii/description/?envType=x",
      { platformId: "leetcode", externalId: "jump-game-ii", titleGuess: "Jump Game II" },
    ],
    [
      "leetcode.cn/problems/kth-smallest-element-in-a-bst",
      {
        platformId: "leetcode",
        externalId: "kth-smallest-element-in-a-bst",
        titleGuess: "Kth Smallest Element in a Bst",
      },
    ],
    [
      "https://codeforces.com/problemset/problem/1520/D",
      { platformId: "codeforces", externalId: "1520D" },
    ],
    [
      "https://codeforces.com/contest/1520/problem/d",
      { platformId: "codeforces", externalId: "1520D" },
    ],
    [
      "https://codeforces.com/gym/102000/problem/A",
      { platformId: "codeforces", externalId: "102000A" },
    ],
    [
      "https://m1.codeforces.com/contest/1873/problem/E1",
      { platformId: "codeforces", externalId: "1873E1" },
    ],
    ["https://www.codechef.com/problems/ABC", { platformId: "codechef", externalId: "ABC" }],
    [
      "https://www.codechef.com/START100A/problems/XYZ",
      { platformId: "codechef", externalId: "XYZ" },
    ],
    [
      "https://atcoder.jp/contests/abc300/tasks/abc300_d",
      { platformId: "atcoder", externalId: "abc300_d" },
    ],
    ["https://cses.fi/problemset/task/1068", { platformId: "cses", externalId: "1068" }],
    [
      "https://www.geeksforgeeks.org/problems/kadanes-algorithm-1587115620/1",
      { platformId: "gfg", titleGuess: "Kadanes Algorithm" },
    ],
    [
      "https://www.hackerrank.com/challenges/ctci-array-left-rotation/problem",
      { platformId: "hackerrank", titleGuess: "Ctci Array Left Rotation" },
    ],
    [
      "https://www.interviewbit.com/problems/max-sum-contiguous-subarray/",
      { platformId: "interviewbit", titleGuess: "Max Sum Contiguous Subarray" },
    ],
    [
      "https://www.naukri.com/code360/problems/reverse-linked-list_920513",
      { platformId: "code360", titleGuess: "Reverse Linked List" },
    ],
    ["https://www.spoj.com/problems/PRIME1/", { platformId: "spoj", externalId: "PRIME1" }],
  ] as const)("%s", (url, expected) => {
    expect(detectFromUrl(url)).toEqual(expected)
  })

  it("knows the platform even when the path is not a problem", () => {
    expect(detectFromUrl("https://codeforces.com/blog/entry/1")).toEqual({
      platformId: "codeforces",
    })
    expect(detectFromUrl("https://leetcode.com/")).toEqual({ platformId: "leetcode" })
  })

  it("does not match lookalike hosts", () => {
    expect(detectFromUrl("https://notleetcode.com/problems/two-sum").platformId).toBe("other")
  })

  it.each([
    "",
    "   ",
    "not a url",
    "http://",
    "::::",
    "https://%zz",
    "https://example.com/problems/x",
    "javascript:alert(1)",
  ])("never throws on garbage: %j", (input) => {
    expect(() => detectFromUrl(input)).not.toThrow()
    expect(detectFromUrl(input).platformId).toBe("other")
  })
})

describe("titleFromSlug", () => {
  it("title-cases and keeps small words lowercase", () => {
    expect(titleFromSlug("best-time-to-buy-and-sell-stock")).toBe("Best Time to Buy and Sell Stock")
    expect(titleFromSlug("3sum")).toBe("3sum")
  })
})
