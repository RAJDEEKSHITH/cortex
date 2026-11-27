import { cpp, resolve, rev, solve, type SeedProblem } from "./types"

// Trees, heaps, graphs, DP.
export const SEED_PRACTICE_ADVANCED: SeedProblem[] = [
  {
    title: "Lowest Common Ancestor of a Binary Tree",
    url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
    platform: "leetcode",
    externalId: "lowest-common-ancestor-of-a-binary-tree",
    difficulty: "medium",
    patterns: ["trees/lca", "trees/dfs"],
    tags: ["blind-75"],
    keyInsight:
      "Return the node if it is p or q; if both subtrees return non-null, the current node is the LCA.",
    solutions: [
      {
        title: "Recursive DFS",
        time: "O(n)",
        space: "O(h)",
        body: cpp(
          "Each call reports whether p or q lives in its subtree.",
          String.raw`
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* l = lowestCommonAncestor(root->left, p, q);
    TreeNode* r = lowestCommonAncestor(root->right, p, q);
    if (l && r) return root;
    return l ? l : r;
}`
        ),
      },
    ],
    attempts: [solve(80, "needed_hint", 28, { mistakes: ["missed-edge-case"] }), rev(40)],
  },
  {
    title: "Binary Tree Maximum Path Sum",
    url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
    platform: "leetcode",
    externalId: "binary-tree-maximum-path-sum",
    difficulty: "hard",
    patterns: ["trees/diameter-paths", "dp/trees"],
    tags: ["blind-75"],
    keyInsight:
      "Return the best *downward* path; update the answer with the path that bends at this node. Clamp negatives to 0.",
    starred: true,
    board: "to_revise",
    solutions: [
      {
        title: "DFS returning best downward gain",
        time: "O(n)",
        space: "O(h)",
        body: cpp(
          "Two different quantities: what the parent may use (one branch) vs. what can be the answer (both branches).",
          String.raw`
int best = INT_MIN;

int gain(TreeNode* node) {
    if (!node) return 0;
    int l = max(0, gain(node->left));
    int r = max(0, gain(node->right));
    best = max(best, node->val + l + r);
    return node->val + max(l, r);
}

int maxPathSum(TreeNode* root) {
    gain(root);
    return best;
}`
        ),
      },
    ],
    attempts: [
      solve(58, "read_editorial", 55, {
        mistakes: ["dp-state", "missed-edge-case"],
        notes: "Returned the bent path to the parent; all-negative tree also broke it.",
      }),
      rev(3),
    ],
  },
  {
    title: "Kth Largest Element in an Array",
    url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    platform: "leetcode",
    externalId: "kth-largest-element-in-an-array",
    difficulty: "medium",
    patterns: ["heap/top-k"],
    tags: ["neetcode-150"],
    keyInsight: "Min-heap of size k: its top is the k-th largest.",
    solutions: [
      {
        title: "Min-heap of size k",
        time: "O(n log k)",
        space: "O(k)",
        body: cpp(
          "Drop the smallest whenever the heap grows past k.",
          String.raw`
int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}`
        ),
      },
      {
        title: "nth_element (quickselect)",
        time: "O(n) average",
        space: "O(1)",
        body: cpp(
          "The standard library already has quickselect.",
          String.raw`
int findKthLargest(vector<int>& nums, int k) {
    nth_element(nums.begin(), nums.begin() + k - 1, nums.end(), greater<>());
    return nums[k - 1];
}`
        ),
      },
    ],
    attempts: [solve(88, "solved_alone", 12)],
  },
  {
    title: "Find Median from Data Stream",
    url: "https://leetcode.com/problems/find-median-from-data-stream/",
    platform: "leetcode",
    externalId: "find-median-from-data-stream",
    difficulty: "hard",
    patterns: ["heap/two-heaps", "misc/design"],
    tags: ["blind-75"],
    keyInsight: "Max-heap for the lower half, min-heap for the upper half; keep sizes within one.",
    solutions: [
      {
        title: "Two heaps",
        time: "O(log n) add, O(1) median",
        space: "O(n)",
        body: cpp(
          "Push to `lo`, move its max to `hi`, rebalance so `lo` is never smaller.",
          String.raw`
class MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<>> hi;
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top());
        lo.pop();
        if (hi.size() > lo.size()) {
            lo.push(hi.top());
            hi.pop();
        }
    }
    double findMedian() {
        return lo.size() > hi.size() ? lo.top() : (lo.top() + (double)hi.top()) / 2;
    }
};`
        ),
      },
    ],
    attempts: [solve(38, "needed_hint", 30, { mistakes: ["wrong-ds"] })],
  },
  {
    title: "Number of Islands",
    url: "https://leetcode.com/problems/number-of-islands/",
    platform: "leetcode",
    externalId: "number-of-islands",
    difficulty: "medium",
    patterns: ["graphs/grid", "graphs/dfs"],
    tags: ["blind-75"],
    keyInsight: "Each unvisited '1' starts a flood fill; count how many fills you start.",
    board: "confident",
    solutions: [
      {
        title: "BFS flood fill",
        time: "O(nm)",
        space: "O(nm)",
        body: cpp(
          "Mark cells as water when visited instead of keeping a separate array.",
          String.raw`
int numIslands(vector<vector<char>>& g) {
    int n = g.size(), m = g[0].size(), islands = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] != '1') continue;
            islands++;
            queue<pair<int, int>> q;
            q.push({i, j});
            g[i][j] = '0';
            while (!q.empty()) {
                auto [r, c] = q.front();
                q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] != '1') continue;
                    g[nr][nc] = '0';
                    q.push({nr, nc});
                }
            }
        }
    return islands;
}`
        ),
      },
    ],
    attempts: [solve(118, "solved_alone", 15), resolve(75, "solved_alone", 9), rev(30), rev(6)],
  },
  {
    title: "Course Schedule",
    url: "https://leetcode.com/problems/course-schedule/",
    platform: "leetcode",
    externalId: "course-schedule",
    difficulty: "medium",
    patterns: ["graphs/topo-sort", "graphs/cycle-detection"],
    tags: ["blind-75"],
    keyInsight:
      "Kahn's algorithm: all courses can be taken iff the topological order contains every node.",
    board: "revising",
    solutions: [
      {
        title: "Kahn's algorithm",
        time: "O(V + E)",
        space: "O(V + E)",
        body: cpp(
          "Repeatedly take courses with no remaining prerequisites.",
          String.raw`
bool canFinish(int n, vector<vector<int>>& pre) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n);
    for (auto& p : pre) {
        adj[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int i = 0; i < n; i++) if (!indeg[i]) q.push(i);
    int taken = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        taken++;
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return taken == n;
}`
        ),
      },
    ],
    attempts: [solve(72, "solved_alone", 25), resolve(35, "solved_alone", 15), rev(8)],
  },
  {
    title: "Coin Change",
    url: "https://leetcode.com/problems/coin-change/",
    platform: "leetcode",
    externalId: "coin-change",
    difficulty: "medium",
    patterns: ["dp/knapsack-unbounded"],
    tags: ["blind-75", "dp-classic"],
    keyInsight: "dp[x] = 1 + min over coins dp[x − c]; dp[0] = 0, everything else starts at ∞.",
    board: "to_revise",
    solutions: [
      {
        title: "Bottom-up DP",
        time: "O(amount · n)",
        space: "O(amount)",
        body: cpp(
          "Unbounded knapsack: iterate amounts in increasing order.",
          String.raw`
int coinChange(vector<int>& coins, int amount) {
    const int INF = 1e9;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int x = 1; x <= amount; x++)
        for (int c : coins)
            if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;
    return dp[amount] >= INF ? -1 : dp[amount];
}`
        ),
      },
    ],
    attempts: [
      solve(68, "needed_hint", 30, {
        mistakes: ["dp-base", "unproven-greedy"],
        notes: "Started with greedy largest-coin-first.",
      }),
    ],
  },
  {
    title: "Longest Increasing Subsequence",
    url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    platform: "leetcode",
    externalId: "longest-increasing-subsequence",
    difficulty: "medium",
    patterns: ["dp/lis", "binary-search/on-index"],
    tags: ["blind-75", "dp-classic"],
    keyInsight:
      "`tails[k]` = smallest tail of an increasing subsequence of length k + 1; lower_bound to place each x.",
    notes:
      "The `tails` array is **not** an LIS itself — only its length is meaningful.\n\nFor *non-decreasing* subsequences use `upper_bound` instead.",
    starred: true,
    board: "revising",
    solutions: [
      {
        title: "O(n²) DP",
        time: "O(n²)",
        space: "O(n)",
        body: cpp(
          "dp[i] = longest increasing subsequence ending at i.",
          String.raw`
int lengthOfLIS(vector<int>& a) {
    int n = a.size(), best = 0;
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}`
        ),
      },
      {
        title: "Patience sorting",
        time: "O(n log n)",
        space: "O(n)",
        body: cpp(
          "Replace the first tail ≥ x, or extend.",
          String.raw`
int lengthOfLIS(vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}`
        ),
      },
    ],
    attempts: [
      solve(66, "solved_alone", 25, { notes: "Only the O(n²) one." }),
      resolve(30, "needed_hint", 20, { notes: "Needed a hint for the n log n version." }),
      rev(1),
    ],
  },
  {
    title: "Edit Distance",
    url: "https://leetcode.com/problems/edit-distance/",
    platform: "leetcode",
    externalId: "edit-distance",
    difficulty: "medium",
    patterns: ["dp/lcs-edit", "dp/strings"],
    tags: ["dp-classic"],
    keyInsight:
      "dp[i][j] = cost for prefixes; match → dp[i−1][j−1], else 1 + min(insert, delete, replace).",
    board: "revising",
    solutions: [
      {
        title: "2D DP",
        time: "O(nm)",
        space: "O(nm)",
        body: cpp(
          "Base cases: transforming to/from the empty string costs its length.",
          String.raw`
int minDistance(string a, string b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = a[i - 1] == b[j - 1]
                ? dp[i - 1][j - 1]
                : 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
    return dp[n][m];
}`
        ),
      },
    ],
    attempts: [solve(28, "read_editorial", 40, { mistakes: ["dp-transition"] }), rev(14), rev(4)],
  },
  {
    title: "Best Time to Buy and Sell Stock with Cooldown",
    url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
    platform: "leetcode",
    externalId: "best-time-to-buy-and-sell-stock-with-cooldown",
    difficulty: "medium",
    patterns: ["dp/state-machine"],
    tags: ["stocks"],
    keyInsight:
      "States hold / sold / rest; `sold` can only go to `rest`, so the cooldown is a transition.",
    solutions: [
      {
        title: "State machine DP",
        time: "O(n)",
        space: "O(1)",
        body: cpp(
          "Update all three states from the previous day's values.",
          String.raw`
int maxProfit(vector<int>& prices) {
    int hold = INT_MIN / 2, sold = 0, rest = 0;
    for (int p : prices) {
        int prevSold = sold;
        sold = hold + p;
        hold = max(hold, rest - p);
        rest = max(rest, prevSold);
    }
    return max(sold, rest);
}`
        ),
      },
    ],
    attempts: [
      solve(63, "read_editorial", 50, {
        mistakes: ["dp-state", "dp-transition"],
        notes: "Tried a single dp[i] with a skip — states were the missing piece.",
      }),
    ],
  },
  {
    title: "Frog 1",
    url: "https://atcoder.jp/contests/dp/tasks/dp_a",
    platform: "atcoder",
    externalId: "dp_a",
    patterns: ["dp/1d"],
    tags: ["atcoder-dp"],
    keyInsight: "dp[i] = min(dp[i−1] + |h_i − h_{i−1}|, dp[i−2] + |h_i − h_{i−2}|).",
    solutions: [
      {
        title: "1D DP",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Each stone is reached from one of the two previous stones.",
          String.raw`
int solve(const vector<int>& h) {
    int n = h.size();
    vector<int> dp(n, INT_MAX);
    dp[0] = 0;
    for (int i = 1; i < n; i++) {
        dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);
        if (i > 1) dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
    }
    return dp[n - 1];
}`
        ),
      },
    ],
    attempts: [solve(100, "solved_alone", 12)],
  },
  {
    title: "Knapsack 1",
    url: "https://atcoder.jp/contests/dp/tasks/dp_d",
    platform: "atcoder",
    externalId: "dp_d",
    rating: 1100,
    patterns: ["dp/knapsack-01"],
    tags: ["atcoder-dp", "dp-classic"],
    keyInsight:
      "dp[w] = best value with capacity w; iterate w downwards so each item is used once.",
    solutions: [
      {
        title: "1D 0/1 knapsack",
        time: "O(nW)",
        space: "O(W)",
        body: cpp(
          "Descending capacity loop keeps it 0/1. Values need `long long`.",
          String.raw`
long long solve(int W, const vector<pair<int, int>>& items) {
    vector<long long> dp(W + 1, 0);
    for (auto [w, v] : items)
        for (int c = W; c >= w; c--)
            dp[c] = max(dp[c], dp[c - w] + v);
    return dp[W];
}`
        ),
      },
    ],
    attempts: [solve(98, "needed_hint", 30, { mistakes: ["dp-state", "overflow"] })],
  },
]
