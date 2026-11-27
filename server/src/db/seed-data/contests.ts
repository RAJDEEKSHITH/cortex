import { cpp, solve, type SeedContest, type SeedProblem } from "./types"

export const SEED_CONTESTS: SeedContest[] = [
  {
    key: "cf719",
    platform: "codeforces",
    name: "Codeforces Round 719 (Div. 3)",
    url: "https://codeforces.com/contest/1520",
    ago: 130,
    rank: 2345,
    ratingBefore: 1384,
    ratingAfter: 1452,
    problemsTotal: 8,
    notes:
      "Fast on A–D. Spent 40 minutes on E trying to simulate moves instead of thinking about the **median**.\n\n- Next time: when moves are symmetric, think about where everything *ends up*.",
  },
  {
    key: "cf790",
    platform: "codeforces",
    name: "Codeforces Round 790 (Div. 4)",
    url: "https://codeforces.com/contest/1676",
    ago: 95,
    rank: 1203,
    ratingBefore: 1452,
    ratingAfter: 1531,
    problemsTotal: 8,
    notes: "Good round. G was a plain subtree DFS but my recursive solution hit the stack limit.",
  },
  {
    key: "edu156",
    platform: "codeforces",
    name: "Educational Codeforces Round 156 (Div. 2)",
    url: "https://codeforces.com/contest/1886",
    ago: 45,
    rank: 5120,
    ratingBefore: 1531,
    ratingAfter: 1487,
    problemsTotal: 6,
    notes:
      "B took two WAs because of floating point output. Never got to C.\n\n> Print with `setprecision(10)` and binary search on the radius instead of solving inequalities by hand.",
  },
  {
    key: "starters110",
    platform: "codechef",
    name: "CodeChef Starters 110 (Div. 3)",
    url: "https://www.codechef.com/START110",
    ago: 12,
    rank: 1876,
    ratingBefore: 1612,
    ratingAfter: 1658,
    problemsTotal: 7,
    notes: "Solved 4. The 5th needed `long long` — I only noticed after the contest.",
  },
]

export const SEED_CONTEST_PROBLEMS: SeedProblem[] = [
  {
    title: "Same Differences",
    url: "https://codeforces.com/contest/1520/problem/D",
    platform: "codeforces",
    externalId: "1520D",
    rating: 1200,
    patterns: ["arrays/hashing", "math/combinatorics"],
    tags: ["counting"],
    keyInsight: "a_j − a_i = j − i ⇔ a_i − i = a_j − j: count equal values of a_i − i.",
    starred: true,
    contest: { key: "cf719", result: "in_contest" },
    solutions: [
      {
        title: "Count a[i] − i",
        time: "O(n log n)",
        space: "O(n)",
        body: cpp(
          "Rewrite the condition so each side depends on one index, then count pairs with a map.",
          String.raw`
long long solve(const vector<int>& a) {
    map<int, long long> cnt;
    long long pairs = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        int key = a[i] - i;
        pairs += cnt[key];
        cnt[key]++;
    }
    return pairs;
}`
        ),
      },
    ],
    attempts: [solve(130, "solved_alone", 22)],
  },
  {
    title: "Arranging The Sheep",
    url: "https://codeforces.com/contest/1520/problem/E",
    platform: "codeforces",
    externalId: "1520E",
    rating: 1400,
    patterns: ["greedy/sorting", "greedy/exchange"],
    tags: ["median"],
    keyInsight:
      "Move every sheep towards the median sheep; total cost is Σ |pos_i − (pos_m − m + i)|.",
    board: "to_revise",
    contest: { key: "cf719", result: "upsolve_pending" },
    solutions: [
      {
        title: "Gather around the median",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "The median sheep never needs to move. Sheep `i` (0-based among sheep) ends at `p[m] - m + i`.",
          String.raw`
long long solve(const string& s) {
    vector<int> p;
    for (int i = 0; i < (int)s.size(); i++)
        if (s[i] == '*') p.push_back(i);
    int k = p.size(), m = k / 2;
    long long cost = 0;
    for (int i = 0; i < k; i++)
        cost += abs(p[i] - (p[m] - m + i));
    return cost;
}`
        ),
      },
    ],
    attempts: [
      solve(130, "failed", 40, {
        mistakes: ["couldnt-find-approach", "wrong-pattern"],
        notes: "Tried to simulate moves greedily from both ends.",
      }),
      solve(125, "read_editorial", 35, { notes: "Median trick — classic, should have known it." }),
    ],
  },
  {
    title: "Eating Queries",
    url: "https://codeforces.com/contest/1676/problem/E",
    platform: "codeforces",
    externalId: "1676E",
    rating: 1100,
    patterns: ["arrays/prefix-sum", "binary-search/on-index"],
    tags: ["queries"],
    keyInsight: "Sort candies descending, prefix sums, then lower_bound for each query.",
    contest: { key: "cf790", result: "in_contest" },
    solutions: [
      {
        title: "Prefix sums + lower_bound",
        time: "O((n + q) log n)",
        space: "O(n)",
        body: cpp(
          "Eating the biggest candies first minimises the count.",
          String.raw`
vector<int> solve(vector<long long> a, const vector<long long>& qs) {
    sort(a.rbegin(), a.rend());
    vector<long long> pre(a.size());
    partial_sum(a.begin(), a.end(), pre.begin());
    vector<int> ans;
    for (long long x : qs) {
        auto it = lower_bound(pre.begin(), pre.end(), x);
        ans.push_back(it == pre.end() ? -1 : int(it - pre.begin()) + 1);
    }
    return ans;
}`
        ),
      },
    ],
    attempts: [solve(95, "solved_alone", 18)],
  },
  {
    title: "White-Black Balanced Subtrees",
    url: "https://codeforces.com/contest/1676/problem/G",
    platform: "codeforces",
    externalId: "1676G",
    rating: 1300,
    patterns: ["trees/dfs"],
    tags: ["subtree"],
    keyInsight:
      "Parents have smaller indices — process vertices n..2 and push counts to the parent, no recursion.",
    contest: { key: "cf790", result: "upsolve_pending" },
    solutions: [
      {
        title: "Iterative subtree sums",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Since `p[i] < i`, iterating backwards visits children before parents.",
          String.raw`
int solve(int n, const vector<int>& par, const string& color) {
    vector<int> bal(n + 1);
    for (int v = 1; v <= n; v++) bal[v] = color[v - 1] == 'W' ? 1 : -1;
    int ans = 0;
    for (int v = n; v >= 1; v--) {
        if (bal[v] == 0) ans++;
        if (v > 1) bal[par[v]] += bal[v];
    }
    return ans;
}`
        ),
      },
    ],
    attempts: [
      solve(95, "failed", 30, {
        mistakes: ["recursion-depth", "implementation-bug"],
        notes: "Recursive DFS → stack overflow on a bamboo tree (n = 4000 per test, many tests).",
      }),
    ],
  },
  {
    title: "Sum of Three",
    url: "https://codeforces.com/contest/1886/problem/A",
    platform: "codeforces",
    externalId: "1886A",
    rating: 800,
    patterns: ["math/modular", "misc/constructive"],
    tags: [],
    keyInsight: "Try x = 1, y ∈ {2, 4}; z = n − x − y must be distinct and not divisible by 3.",
    contest: { key: "edu156", result: "in_contest" },
    solutions: [
      {
        title: "Small brute force",
        time: "O(1)",
        space: "O(1)",
        body: cpp(
          "Only a few small values for x and y ever matter.",
          String.raw`
optional<array<int, 3>> solve(int n) {
    for (int x = 1; x <= 10; x++)
        for (int y = x + 1; y <= 10; y++) {
            int z = n - x - y;
            if (z > y && x % 3 && y % 3 && z % 3) return array<int, 3>{x, y, z};
        }
    return nullopt;
}`
        ),
      },
    ],
    attempts: [solve(45, "solved_alone", 6)],
  },
  {
    title: "Fear of the Dark",
    url: "https://codeforces.com/contest/1886/problem/B",
    platform: "codeforces",
    externalId: "1886B",
    rating: 1200,
    patterns: ["binary-search/real", "geometry/basics"],
    tags: ["precision"],
    keyInsight:
      "Either one lantern covers O and P, or each covers one and the two circles touch (r ≥ |AB|/2).",
    contest: { key: "edu156", result: "in_contest" },
    solutions: [
      {
        title: "Case analysis",
        time: "O(1)",
        space: "O(1)",
        body: cpp(
          "Take the min over: single lantern covering both, or A/B covering one each with r ≥ |AB| / 2.",
          String.raw`
double solve(P p, P a, P b) {
    P o{0, 0};
    double r = 1e18;
    r = min(r, max(dist(a, o), dist(a, p)));
    r = min(r, max(dist(b, o), dist(b, p)));
    double half = dist(a, b) / 2;
    r = min(r, max({half, dist(a, o), dist(b, p)}));
    r = min(r, max({half, dist(b, o), dist(a, p)}));
    return r;  // print with setprecision(10)
}`
        ),
      },
    ],
    attempts: [
      solve(45, "solved_alone", 38, {
        mistakes: ["precision"],
        notes: "Two WAs: default cout precision.",
      }),
    ],
  },
  {
    title: "Decreasing String",
    url: "https://codeforces.com/contest/1886/problem/C",
    platform: "codeforces",
    externalId: "1886C",
    rating: 1600,
    patterns: ["stack-queue/monotonic-stack", "strings/parsing"],
    tags: [],
    keyInsight:
      "Removal order = pop from a monotonic stack; find which round contains position pos.",
    contest: { key: "edu156", result: "upsolve_pending" },
    solutions: [],
    attempts: [],
  },
  {
    title: "Chef and Subarray Sums",
    url: "https://www.codechef.com/START110/problems/SUBARRSUM",
    platform: "codechef",
    externalId: "SUBARRSUM",
    rating: 1350,
    patterns: ["arrays/prefix-sum", "arrays/hashing"],
    tags: [],
    keyInsight:
      "Count subarrays with sum k via prefix sums and a frequency map of earlier prefixes.",
    contest: { key: "starters110", result: "in_contest" },
    solutions: [
      {
        title: "Prefix sum + hashmap",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "`sum[l..r] = k` ⇔ `pre[r] − pre[l−1] = k`.",
          String.raw`
long long solve(const vector<long long>& a, long long k) {
    unordered_map<long long, long long> seen{{0, 1}};
    long long pre = 0, ans = 0;
    for (long long x : a) {
        pre += x;
        if (auto it = seen.find(pre - k); it != seen.end()) ans += it->second;
        seen[pre]++;
    }
    return ans;
}`
        ),
      },
    ],
    attempts: [solve(12, "solved_alone", 20)],
  },
  {
    title: "Maximise the Product",
    url: "https://www.codechef.com/START110/problems/MAXPRODK",
    platform: "codechef",
    externalId: "MAXPRODK",
    rating: 1700,
    patterns: ["greedy/with-heap", "math/modular"],
    tags: ["overflow"],
    keyInsight:
      "Always increment the current minimum (min-heap); answer mod 1e9+7 only at the end.",
    contest: { key: "starters110", result: "upsolve_pending" },
    solutions: [],
    attempts: [
      solve(12, "failed", 35, {
        mistakes: ["overflow", "missed-constraint"],
        notes: "Product overflowed int; constraints said a_i ≤ 1e9.",
      }),
    ],
  },
]
