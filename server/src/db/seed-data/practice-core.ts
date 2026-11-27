import { cpp, resolve, rev, solve, type SeedProblem } from "./types"

// Arrays, two pointers, sliding window, binary search, stacks, linked lists.
export const SEED_PRACTICE_CORE: SeedProblem[] = [
  {
    title: "Two Sum",
    url: "https://leetcode.com/problems/two-sum/",
    platform: "leetcode",
    externalId: "two-sum",
    difficulty: "easy",
    patterns: ["arrays/hashing"],
    tags: ["classic", "blind-75"],
    keyInsight: "Look up `target − x` **before** inserting `x` into the value → index map.",
    board: "confident",
    solutions: [
      {
        title: "Brute force",
        time: "O(n²)",
        space: "O(1)",
        body: cpp(
          "Check every pair.",
          String.raw`
vector<int> twoSum(vector<int>& nums, int target) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] + nums[j] == target) return {i, j};
    return {};
}`
        ),
      },
      {
        title: "Hash map — one pass",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Store each value's index; the complement must have been seen earlier.",
          String.raw`
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> idx;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (auto it = idx.find(target - nums[i]); it != idx.end()) return {it->second, i};
        idx[nums[i]] = i;
    }
    return {};
}`
        ),
      },
    ],
    attempts: [solve(148, "solved_alone", 8), rev(120), resolve(60, "solved_alone", 4)],
  },
  {
    title: "Longest Substring Without Repeating Characters",
    url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    platform: "leetcode",
    externalId: "longest-substring-without-repeating-characters",
    difficulty: "medium",
    patterns: ["sliding-window/variable", "sliding-window/with-count"],
    tags: ["blind-75"],
    keyInsight:
      "Jump `left` to `last[c] + 1`, but never move it backwards: `left = max(left, last[c] + 1)`.",
    notes:
      "## Why `max`?\n\n`last[c]` can point **before** the current window (the char was already dropped). Without `max`, `left` would move left and the window would contain duplicates.\n\n- Window invariant: `s[left..right]` has no repeats.\n- Answer is updated after every step.",
    solutions: [
      {
        title: "Sliding window with last index",
        time: "O(n)",
        space: "O(Σ)",
        body: cpp(
          "Track the last position of every character.",
          String.raw`
int lengthOfLongestSubstring(string s) {
    array<int, 256> last;
    last.fill(-1);
    int best = 0;
    for (int left = 0, right = 0; right < (int)s.size(); right++) {
        unsigned char c = s[right];
        left = max(left, last[c] + 1);
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`
        ),
      },
    ],
    attempts: [
      solve(140, "failed", 40, {
        mistakes: ["off-by-one", "missed-edge-case"],
        notes: "Moved left pointer backwards on `abba`.",
      }),
      solve(138, "needed_hint", 35),
      rev(100),
      resolve(40, "solved_alone", 18),
    ],
  },
  {
    title: "Container With Most Water",
    url: "https://leetcode.com/problems/container-with-most-water/",
    platform: "leetcode",
    externalId: "container-with-most-water",
    difficulty: "medium",
    patterns: ["two-pointers/opposite-ends", "greedy/exchange"],
    tags: ["blind-75"],
    keyInsight: "Always move the shorter wall — moving the taller one can never increase the area.",
    solutions: [
      {
        title: "Two pointers",
        time: "O(n)",
        space: "O(1)",
        body: cpp(
          "The area is limited by the shorter wall, so that wall is useless for any narrower container.",
          String.raw`
int maxArea(vector<int>& h) {
    int l = 0, r = h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++;
        else r--;
    }
    return best;
}`
        ),
      },
    ],
    attempts: [solve(135, "solved_alone", 20)],
  },
  {
    title: "Trapping Rain Water",
    url: "https://leetcode.com/problems/trapping-rain-water/",
    platform: "leetcode",
    externalId: "trapping-rain-water",
    difficulty: "hard",
    patterns: ["two-pointers/opposite-ends", "stack-queue/monotonic-stack", "arrays/prefix-sum"],
    tags: ["classic", "neetcode-150"],
    keyInsight:
      "Water at i = min(maxLeft, maxRight) − h[i]; the side with the smaller max is already decided.",
    notes:
      "Three ways to think about it:\n\n| Approach | Time | Space |\n|---|---|---|\n| Prefix / suffix max | $O(n)$ | $O(n)$ |\n| Monotonic stack (by layers) | $O(n)$ | $O(n)$ |\n| Two pointers | $O(n)$ | $O(1)$ |\n\nThe two-pointer version works because if `leftMax < rightMax`, the right side **will** hold at least `leftMax`.",
    starred: true,
    board: "to_revise",
    solutions: [
      {
        title: "Prefix & suffix max",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Precompute the tallest wall on each side.",
          String.raw`
int trap(vector<int>& h) {
    int n = h.size();
    vector<int> L(n), R(n);
    for (int i = 0; i < n; i++) L[i] = max(h[i], i ? L[i - 1] : 0);
    for (int i = n - 1; i >= 0; i--) R[i] = max(h[i], i + 1 < n ? R[i + 1] : 0);
    int water = 0;
    for (int i = 0; i < n; i++) water += min(L[i], R[i]) - h[i];
    return water;
}`
        ),
      },
      {
        title: "Two pointers",
        time: "O(n)",
        space: "O(1)",
        body: cpp(
          "Process the side whose running max is smaller.",
          String.raw`
int trap(vector<int>& h) {
    int l = 0, r = h.size() - 1, lm = 0, rm = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            lm = max(lm, h[l]);
            water += lm - h[l++];
        } else {
            rm = max(rm, h[r]);
            water += rm - h[r--];
        }
    }
    return water;
}`
        ),
      },
    ],
    attempts: [
      solve(52, "failed", 45, {
        mistakes: ["tle", "couldnt-find-approach"],
        notes: "O(n²) scan for both maxima — TLE.",
      }),
      solve(50, "read_editorial", 60),
      rev(25),
      rev(10),
      rev(0),
    ],
  },
  {
    title: "Koko Eating Bananas",
    url: "https://leetcode.com/problems/koko-eating-bananas/",
    platform: "leetcode",
    externalId: "koko-eating-bananas",
    difficulty: "medium",
    patterns: ["binary-search/on-answer"],
    tags: ["neetcode-150"],
    keyInsight: "Hours needed is monotone in speed → binary search the smallest feasible speed.",
    board: "to_revise",
    solutions: [
      {
        title: "Binary search on speed",
        time: "O(n log max)",
        space: "O(1)",
        body: cpp(
          "`hours(k) = Σ ceil(p / k)` decreases as `k` grows.",
          String.raw`
int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`
        ),
      },
    ],
    attempts: [
      solve(105, "read_editorial", 45, {
        mistakes: ["couldnt-find-approach", "wrong-pattern"],
        notes: "Didn't see binary search on the answer.",
      }),
      rev(60),
      resolve(20, "needed_hint", 25, { mistakes: ["overflow"], notes: "Summed hours in int." }),
    ],
  },
  {
    title: "Search in Rotated Sorted Array",
    url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    platform: "leetcode",
    externalId: "search-in-rotated-sorted-array",
    difficulty: "medium",
    patterns: ["binary-search/rotated"],
    tags: ["blind-75"],
    keyInsight:
      "One half around `mid` is always sorted — check if the target lies inside that half.",
    solutions: [
      {
        title: "Modified binary search",
        time: "O(log n)",
        space: "O(1)",
        body: cpp(
          "Decide which half is sorted by comparing with `nums[lo]`.",
          String.raw`
int search(vector<int>& a, int t) {
    int lo = 0, hi = a.size() - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == t) return mid;
        if (a[lo] <= a[mid]) {
            if (a[lo] <= t && t < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (a[mid] < t && t <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`
        ),
      },
    ],
    attempts: [
      solve(112, "failed", 30, {
        mistakes: ["off-by-one"],
        notes: "`<` vs `<=` when comparing to a[lo].",
      }),
      solve(111, "needed_hint", 40),
      resolve(55, "solved_alone", 22),
    ],
  },
  {
    title: "Daily Temperatures",
    url: "https://leetcode.com/problems/daily-temperatures/",
    platform: "leetcode",
    externalId: "daily-temperatures",
    difficulty: "medium",
    patterns: ["stack-queue/monotonic-stack"],
    tags: ["neetcode-150"],
    keyInsight:
      "Keep a decreasing stack of indices; a warmer day pops and answers everything colder.",
    board: "confident",
    solutions: [
      {
        title: "Monotonic stack",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Each index is pushed and popped once.",
          String.raw`
vector<int> dailyTemperatures(vector<int>& t) {
    vector<int> ans(t.size()), st;
    for (int i = 0; i < (int)t.size(); i++) {
        while (!st.empty() && t[st.back()] < t[i]) {
            ans[st.back()] = i - st.back();
            st.pop_back();
        }
        st.push_back(i);
    }
    return ans;
}`
        ),
      },
    ],
    attempts: [
      solve(122, "needed_hint", 30, { mistakes: ["wrong-ds"] }),
      rev(110),
      rev(70),
      resolve(50, "solved_alone", 12),
      resolve(5, "solved_alone", 10),
    ],
  },
  {
    title: "Sliding Window Maximum",
    url: "https://leetcode.com/problems/sliding-window-maximum/",
    platform: "leetcode",
    externalId: "sliding-window-maximum",
    difficulty: "hard",
    patterns: ["sliding-window/monotonic-deque"],
    tags: ["neetcode-150"],
    keyInsight:
      "Deque of indices with decreasing values; front is the max, drop it when it leaves the window.",
    solutions: [],
    attempts: [
      solve(18, "failed", 50, {
        mistakes: ["tle", "wrong-ds"],
        notes: "Used a multiset — passed locally, TLE on 1e5 with k = 1.",
      }),
    ],
  },
  {
    title: "Reverse Linked List",
    url: "https://leetcode.com/problems/reverse-linked-list/",
    platform: "leetcode",
    externalId: "reverse-linked-list",
    difficulty: "easy",
    patterns: ["linked-list/reversal"],
    tags: ["classic", "blind-75"],
    keyInsight: "Three pointers: save `next`, point `cur` back to `prev`, advance both.",
    board: "confident",
    solutions: [
      {
        title: "Iterative",
        time: "O(n)",
        space: "O(1)",
        body: cpp(
          "Reverse one link per step.",
          String.raw`
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`
        ),
      },
      {
        title: "Recursive",
        time: "O(n)",
        space: "O(n)",
        body: cpp(
          "Reverse the rest, then hook the current node at the end.",
          String.raw`
ListNode* reverseList(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* rest = reverseList(head->next);
    head->next->next = head;
    head->next = nullptr;
    return rest;
}`
        ),
      },
    ],
    attempts: [
      solve(145, "solved_alone", 10),
      resolve(90, "solved_alone", 5),
      resolve(2, "solved_alone", 4),
    ],
  },
  {
    title: "Weird Algorithm",
    url: "https://cses.fi/problemset/task/1068",
    platform: "cses",
    externalId: "1068",
    difficulty: "easy",
    patterns: ["misc/implementation"],
    tags: ["cses-intro"],
    keyInsight: "Just simulate — but values exceed 2³¹, use `long long`.",
    solutions: [
      {
        title: "Simulation",
        time: "O(steps)",
        space: "O(1)",
        body: cpp(
          "Collatz sequence.",
          String.raw`
int main() {
    long long n;
    cin >> n;
    while (true) {
        cout << n << ' ';
        if (n == 1) break;
        n = n % 2 ? 3 * n + 1 : n / 2;
    }
}`
        ),
      },
    ],
    attempts: [
      solve(142, "solved_alone", 6, { mistakes: ["overflow"], notes: "First submit with int." }),
    ],
  },
  {
    title: "Implement Trie (Prefix Tree)",
    url: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    platform: "leetcode",
    externalId: "implement-trie-prefix-tree",
    difficulty: "medium",
    patterns: ["strings/trie", "misc/design"],
    tags: ["blind-75"],
    keyInsight: "",
    loggedAgo: 2,
    solutions: [],
    attempts: [],
  },
]
