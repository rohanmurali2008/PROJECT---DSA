import type { ProblemDetail } from '../types/dsa.ts';

export const CURATED_PROBLEMS: ProblemDetail[] = [
  // ========================
  // 1. ARRAYS & HASHING
  // ========================
  {
    id: 'curated-two-sum',
    title: 'Two Sum Index Pair',
    topic: 'arrays-hashing',
    topicName: 'Arrays & Hashing',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 900,
    tags: ['hash map', 'arrays'],
    estimatedMinutes: 8,
    isExecutable: true,
    summary: 'Return indices of two numbers that add up to the target value.',
    description:
      'Given an array of integers `nums` and an integer `target`, return the two distinct indices `[i, j]` such that `nums[i] + nums[j] === target`. Return indices in ascending order `[i, j]`. You may assume each input has one valid answer.',
    constraints: ['2 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'Exactly one valid pair exists'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    hints: ['Store each seen value and its index in a Map.', 'Check whether target - nums[i] has already been seen before inserting nums[i].'],
    complexityTarget: { time: 'O(n)', space: 'O(n)' },
    functionName: 'twoSum',
    starterCode: `function twoSum(nums, target) {
  // Return [i, j] with i < j where nums[i] + nums[j] === target
  const seen = new Map();
  
}`,
    solutionCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
    pythonTemplate: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    cppTemplate: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); ++i) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}`,
    testCases: [
      { id: 't1', label: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 't2', label: 'Non-first elements', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 't3', label: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] },
      { id: 't4', label: 'Negative numbers', args: [[-5, 8, 12, -3], 5], expected: [1, 3] },
    ],
  },
  {
    id: 'curated-subarray-sum-debug',
    title: 'Fix Prefix Sum Count',
    topic: 'arrays-hashing',
    topicName: 'Arrays & Hashing',
    difficulty: 'medium',
    format: 'debug',
    source: 'curated',
    rating: 1400,
    tags: ['prefix sum', 'hash map', 'debugging'],
    estimatedMinutes: 10,
    isExecutable: true,
    summary: 'Debug a subarray-sum-equals-k implementation that misses subarrays starting at index 0.',
    description:
      'The function `subarraySum(nums, k)` is supposed to count all contiguous subarrays whose elements sum to `k`. However, it fails on several test cases because of initialization and map-update bugs. Find and fix the bugs so all tests pass.',
    constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7'],
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2' },
      { input: 'nums = [1, 2, 3], k = 3', output: '2' },
    ],
    hints: ['What prefix sum count must be present before scanning index 0?', 'Check whether the map stores the frequency of `prefix` or `prefix - k`.'],
    bugSummary: 'Missing initial base frequency `0 -> 1` and overwriting count instead of incrementing.',
    complexityTarget: { time: 'O(n)', space: 'O(n)' },
    functionName: 'subarraySum',
    starterCode: `function subarraySum(nums, k) {
  const freq = new Map();
  // Bug 1: Missing base prefix sum entry
  let prefix = 0;
  let count = 0;

  for (const x of nums) {
    prefix += x;
    if (freq.has(prefix - k)) {
      count += freq.get(prefix - k);
    }
    // Bug 2: Overwrites existing prefix count instead of accumulating
    freq.set(prefix, 1);
  }
  return count;
}`,
    solutionCode: `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let prefix = 0;
  let count = 0;

  for (const x of nums) {
    prefix += x;
    if (freq.has(prefix - k)) {
      count += freq.get(prefix - k);
    }
    freq.set(prefix, (freq.get(prefix) || 0) + 1);
  }
  return count;
}`,
    testCases: [
      { id: 't1', label: 'Simple ones', args: [[1, 1, 1], 2], expected: 2 },
      { id: 't2', label: 'Prefix starts at 0', args: [[1, 2, 3], 3], expected: 2 },
      { id: 't3', label: 'Negative & zero values', args: [[1, -1, 0], 0], expected: 3 },
      { id: 't4', label: 'Single match', args: [[5], 5], expected: 1 },
    ],
  },
  {
    id: 'curated-hash-collision-mcq',
    title: 'Hash Map Amortized Lookup',
    topic: 'arrays-hashing',
    topicName: 'Arrays & Hashing',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 1000,
    tags: ['hash table', 'complexity'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Identify when hash map operations degrade from O(1) to O(n).',
    description: 'Analyze hash table performance under adversarial or poorly distributed keys.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Think about chaining vs. uniform distribution.'],
    mcq: {
      prompt: 'When does a standard separate-chaining hash map experience O(n) worst-case lookup time for a single key?',
      options: [
        'Whenever the load factor drops below 0.25 after deletions',
        'When all n keys hash to the exact same bucket index',
        'When keys are inserted in strictly ascending sorted order',
        'Whenever string keys are longer than 8 characters',
      ],
      correctIndex: 1,
      explanation: 'If all n keys collide into a single bucket, separate chaining must linearly scan all n entries inside that bucket, turning lookup from O(1) average into O(n) worst-case.',
    },
  },

  // ========================
  // 2. TWO POINTERS
  // ========================
  {
    id: 'curated-container-water',
    title: 'Container With Most Water',
    topic: 'two-pointers',
    topicName: 'Two Pointers',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1300,
    tags: ['two pointers', 'greedy'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Maximize trapped area between two vertical lines using opposite-end pointers.',
    description:
      'Given an array `height` of non-negative integers representing vertical line heights at indices `0..n-1`, find two lines that together with the x-axis form a container holding the most water. Return the maximum area.',
    constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      { input: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]', output: '49' },
      { input: 'height = [1, 1]', output: '1' },
    ],
    hints: ['Start left = 0 and right = n - 1.', 'Moving the taller wall can only shrink the width without raising the height limit.'],
    complexityTarget: { time: 'O(n)', space: 'O(1)' },
    functionName: 'maxArea',
    starterCode: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  
  return best;
}`,
    solutionCode: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  while (left < right) {
    const area = Math.min(height[left], height[right]) * (right - left);
    if (area > best) best = area;
    if (height[left] < height[right]) {
      left++;
    } else {
      right--;
    }
  }
  return best;
}`,
    testCases: [
      { id: 't1', label: 'Standard heights', args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { id: 't2', label: 'Two walls', args: [[1, 1]], expected: 1 },
      { id: 't3', label: 'Monotonic increasing', args: [[1, 2, 3, 4, 5]], expected: 6 },
      { id: 't4', label: 'Tall inner walls', args: [[1, 10, 10, 1]], expected: 10 },
    ],
  },
  {
    id: 'curated-two-sum-sorted-debug',
    title: 'Fix Palindrome Pointer Check',
    topic: 'two-pointers',
    topicName: 'Two Pointers',
    difficulty: 'easy',
    format: 'debug',
    source: 'curated',
    rating: 900,
    tags: ['two pointers', 'strings', 'debugging'],
    estimatedMinutes: 7,
    isExecutable: true,
    summary: 'Repair an alphanumeric palindrome checker with flawed pointer advancement.',
    description:
      'Fix `isPalindrome(s)` so it ignores non-alphanumeric characters and letter casing, returning `true` if `s` reads the same forward and backward.',
    constraints: ['0 <= s.length <= 10^5'],
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
    ],
    hints: ['Check pointer direction on the right end.', 'Be sure to lowercase characters before comparing.'],
    bugSummary: 'Wrong right pointer increment (`right++` instead of `right--`) and case-sensitive comparison.',
    functionName: 'isPalindrome',
    starterCode: `function isPalindrome(s) {
  const isAlnum = (ch) => /[a-z0-9]/i.test(ch);
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    while (left < right && !isAlnum(s[left])) left++;
    while (left < right && !isAlnum(s[right])) right++;
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}`,
    solutionCode: `function isPalindrome(s) {
  const isAlnum = (ch) => /[a-z0-9]/i.test(ch);
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    while (left < right && !isAlnum(s[left])) left++;
    while (left < right && !isAlnum(s[right])) right--;
    if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
    left++;
    right--;
  }
  return true;
}`,
    testCases: [
      { id: 't1', label: 'Classic phrase', args: ['A man, a plan, a canal: Panama'], expected: true },
      { id: 't2', label: 'Non-palindrome', args: ['race a car'], expected: false },
      { id: 't3', label: 'Empty / spaces', args: ['   '], expected: true },
      { id: 't4', label: 'Mixed digits', args: ['0P'], expected: false },
    ],
  },
  {
    id: 'curated-two-pointer-mcq',
    title: 'Two Pointer Correctness Invariant',
    topic: 'two-pointers',
    topicName: 'Two Pointers',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 1000,
    tags: ['two pointers', 'proof'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Identify why sorting enables safe pointer elimination in 3Sum.',
    description: 'Reason about the pruning invariant when sweeping a sorted array with two pointers.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Focus on what happens when nums[left] + nums[right] > target.'],
    mcq: {
      prompt: 'On a sorted ascending array, if nums[left] + nums[right] > target, why is it safe to decrement right?',
      options: [
        'Because nums[right] paired with any index >= left is also strictly greater than target',
        'Because decrementing right guarantees the sum decreases by exactly 1',
        'Because nums[left] is guaranteed to be negative',
        'Because left and right must always stay an even distance apart',
      ],
      correctIndex: 0,
      explanation: 'Since the array is sorted ascending, every remaining element nums[k] with k >= left is >= nums[left]. Thus nums[k] + nums[right] >= nums[left] + nums[right] > target, so nums[right] cannot form a valid pair.',
    },
  },

  // ========================
  // 3. SLIDING WINDOW
  // ========================
  {
    id: 'curated-longest-unique-substr',
    title: 'Longest Unique Substring',
    topic: 'sliding-window',
    topicName: 'Sliding Window',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1300,
    tags: ['sliding window', 'hash map', 'strings'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Compute the length of the longest substring without repeating characters.',
    description:
      'Given a string `s`, return the length of the longest contiguous substring that contains no duplicate characters.',
    constraints: ['0 <= s.length <= 10^5'],
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.' },
      { input: 's = "bbbbb"', output: '1' },
      { input: 's = "pwwkew"', output: '3' },
    ],
    hints: ['Keep a Map of each character to its last seen index.', 'Never let the left pointer move backward (`Math.max(left, lastSeen + 1)`).'],
    complexityTarget: { time: 'O(n)', space: 'O(min(n, alphabet))' },
    functionName: 'lengthOfLongestSubstring',
    starterCode: `function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  return best;
}`,
    solutionCode: `function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    testCases: [
      { id: 't1', label: 'Repeating blocks', args: ['abcabcbb'], expected: 3 },
      { id: 't2', label: 'All identical', args: ['bbbbb'], expected: 1 },
      { id: 't3', label: 'Overlapping dupes', args: ['pwwkew'], expected: 3 },
      { id: 't4', label: 'Empty string', args: [''], expected: 0 },
      { id: 't5', label: 'Backward trap', args: ['abba'], expected: 2 },
    ],
  },
  {
    id: 'curated-sliding-window-debug',
    title: 'Fix Maximum Subarray Average',
    topic: 'sliding-window',
    topicName: 'Sliding Window',
    difficulty: 'easy',
    format: 'debug',
    source: 'curated',
    rating: 1000,
    tags: ['sliding window', 'debugging'],
    estimatedMinutes: 8,
    isExecutable: true,
    summary: 'Fix an off-by-one bug inside a fixed-size sliding window sum.',
    description:
      'Repair `maxSubarraySumK(nums, k)` so it returns the maximum sum of any contiguous subarray of exact length `k`.',
    constraints: ['1 <= k <= nums.length <= 10^5'],
    examples: [
      { input: 'nums = [2, 1, 5, 1, 3, 2], k = 3', output: '9', explanation: '[5, 1, 3] sums to 9.' },
    ],
    hints: ['Check which outgoing index leaves the window when index `i` enters.'],
    bugSummary: 'Evicts `nums[i - k + 1]` instead of `nums[i - k]` and initializes `best = 0` (breaks all-negative arrays).',
    functionName: 'maxSubarraySumK',
    starterCode: `function maxSubarraySumK(nums, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let best = 0;

  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k + 1];
    if (windowSum > best) best = windowSum;
  }
  return best;
}`,
    solutionCode: `function maxSubarraySumK(nums, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let best = windowSum;

  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k];
    if (windowSum > best) best = windowSum;
  }
  return best;
}`,
    testCases: [
      { id: 't1', label: 'Positive array', args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
      { id: 't2', label: 'All negative', args: [[-5, -2, -8, -1], 2], expected: -3 },
      { id: 't3', label: 'Window equals length', args: [[4, 2, 1], 3], expected: 7 },
    ],
  },
  {
    id: 'curated-sliding-window-mcq',
    title: 'When Sliding Window Fails',
    topic: 'sliding-window',
    topicName: 'Sliding Window',
    difficulty: 'medium',
    format: 'mcq',
    source: 'curated',
    rating: 1350,
    tags: ['sliding window', 'theory'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Spot the precondition violated by negative array weights.',
    description: 'Determine which subarray problem breaks the standard shrinking-window invariant.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Shrinking only works when expanding monotonically pushes the window metric in one direction.'],
    mcq: {
      prompt: 'Why does the classic variable-size sliding window fail to find the shortest subarray with sum >= K when nums contains negative numbers?',
      options: [
        'Negative numbers require O(n log n) sorting before scanning',
        'Removing the left element can increase the window sum, breaking monotonicity',
        'JavaScript arrays cannot hold negative integers in contiguous memory',
        'Sliding windows can only operate on strings, not numeric arrays',
      ],
      correctIndex: 1,
      explanation: 'Shrinking assumes the sum decreases when left advances. With negative values, discarding a negative element increases the sum, so valid shorter windows can be skipped.',
    },
  },

  // ========================
  // 4. STACK & QUEUE
  // ========================
  {
    id: 'curated-valid-parentheses',
    title: 'Balanced Brackets',
    topic: 'stack-queue',
    topicName: 'Stack & Queue',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 800,
    tags: ['stack', 'strings'],
    estimatedMinutes: 8,
    isExecutable: true,
    summary: 'Verify every opening bracket is matched and closed in LIFO order.',
    description:
      'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, return `true` if every open bracket is closed by the same type in the correct order.',
    constraints: ['1 <= s.length <= 10^4'],
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "([)]"', output: 'false' },
    ],
    hints: ['Push opening brackets onto a stack and verify the top on every closing bracket.', 'Return stack.length === 0 at the end.'],
    complexityTarget: { time: 'O(n)', space: 'O(n)' },
    functionName: 'isValidBrackets',
    starterCode: `function isValidBrackets(s) {
  const stack = [];
  const match = { ')': '(', '}': '{', ']': '[' };

  return stack.length === 0;
}`,
    solutionCode: `function isValidBrackets(s) {
  const stack = [];
  const match = { ')': '(', '}': '{', ']': '[' };
  for (const ch of s) {
    if (ch in match) {
      if (stack.pop() !== match[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
    testCases: [
      { id: 't1', label: 'Nested valid', args: ['({[]})'], expected: true },
      { id: 't2', label: 'Crossed invalid', args: ['([)]'], expected: false },
      { id: 't3', label: 'Unclosed opening', args: ['((('], expected: false },
      { id: 't4', label: 'Leading closing', args: [')('], expected: false },
    ],
  },
  {
    id: 'curated-daily-temps-debug',
    title: 'Fix Monotonic Stack Wait Days',
    topic: 'stack-queue',
    topicName: 'Stack & Queue',
    difficulty: 'medium',
    format: 'debug',
    source: 'curated',
    rating: 1450,
    tags: ['monotonic stack', 'debugging'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Fix a monotonic decreasing stack storing values instead of indices.',
    description:
      'Given daily temperatures `temps`, return an array `ans` where `ans[i]` is the number of days you must wait after day `i` for a warmer temperature (or `0` if none exists). Fix the bug in the stack.',
    constraints: ['1 <= temps.length <= 10^5'],
    examples: [{ input: 'temps = [73, 74, 75, 71, 69, 72, 76, 73]', output: '[1, 1, 4, 2, 1, 1, 0, 0]' }],
    hints: ['Compare `temps[i]` with `temps[stack[top]]`, not raw indices, and push indices.'],
    bugSummary: 'Uses `>=` instead of `>` for strictly warmer comparison and pushes temperature values instead of indices.',
    functionName: 'dailyTemperatures',
    starterCode: `function dailyTemperatures(temps) {
  const ans = new Array(temps.length).fill(0);
  const stack = [];

  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[i] >= stack[stack.length - 1]) {
      const prev = stack.pop();
      ans[prev] = i - prev;
    }
    stack.push(temps[i]);
  }
  return ans;
}`,
    solutionCode: `function dailyTemperatures(temps) {
  const ans = new Array(temps.length).fill(0);
  const stack = [];

  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const prev = stack.pop();
      ans[prev] = i - prev;
    }
    stack.push(i);
  }
  return ans;
}`,
    testCases: [
      { id: 't1', label: 'Standard week', args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { id: 't2', label: 'Equal temperatures', args: [[70, 70, 71]], expected: [2, 1, 0] },
      { id: 't3', label: 'Strictly falling', args: [[80, 75, 70]], expected: [0, 0, 0] },
    ],
  },
  {
    id: 'curated-monotonic-stack-mcq',
    title: 'Amortized Time of Monotonic Stack',
    topic: 'stack-queue',
    topicName: 'Stack & Queue',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 1100,
    tags: ['stack', 'complexity'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Explain why a nested while loop inside a for loop runs in O(n).',
    description: 'Assess amortized complexity of monotonic stack passes.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Count how many times each index can be pushed and popped.'],
    mcq: {
      prompt: 'A monotonic stack algorithm has a while loop nested inside a for loop over n elements. What is its worst-case total time complexity?',
      options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(2^n)'],
      correctIndex: 2,
      explanation: 'Every element is pushed onto the stack exactly once and popped at most once, so the total work across all iterations of the inner while loop is bounded by O(n).',
    },
  },

  // ========================
  // 5. BINARY SEARCH
  // ========================
  {
    id: 'curated-binary-search-lower-bound',
    title: 'First Position of Target',
    topic: 'binary-search',
    topicName: 'Binary Search',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 1000,
    tags: ['binary search'],
    estimatedMinutes: 8,
    isExecutable: true,
    summary: 'Find the leftmost index of a target in a sorted array with duplicates.',
    description:
      'Given a sorted array `nums` (possibly containing duplicates) and an integer `target`, return the **first** index where `target` appears, or `-1` if not present.',
    constraints: ['0 <= nums.length <= 10^5', 'Must run in O(log n) time'],
    examples: [
      { input: 'nums = [1, 2, 2, 2, 3, 4], target = 2', output: '1' },
      { input: 'nums = [1, 3, 5], target = 2', output: '-1' },
    ],
    hints: ['When nums[mid] >= target, keep searching left with `right = mid`.'],
    complexityTarget: { time: 'O(log n)', space: 'O(1)' },
    functionName: 'firstOccurrence',
    starterCode: `function firstOccurrence(nums, target) {
  let left = 0;
  let right = nums.length;
  
  return left < nums.length && nums[left] === target ? left : -1;
}`,
    solutionCode: `function firstOccurrence(nums, target) {
  let left = 0;
  let right = nums.length;
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] < target) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }
  return left < nums.length && nums[left] === target ? left : -1;
}`,
    testCases: [
      { id: 't1', label: 'Duplicate block', args: [[1, 2, 2, 2, 3, 4], 2], expected: 1 },
      { id: 't2', label: 'Not present', args: [[1, 3, 5], 2], expected: -1 },
      { id: 't3', label: 'Empty array', args: [[], 1], expected: -1 },
      { id: 't4', label: 'All identical', args: [[7, 7, 7, 7], 7], expected: 0 },
    ],
  },
  {
    id: 'curated-rotated-search-debug',
    title: 'Fix Binary Search Infinite Loop',
    topic: 'binary-search',
    topicName: 'Binary Search',
    difficulty: 'medium',
    format: 'debug',
    source: 'curated',
    rating: 1400,
    tags: ['binary search', 'debugging'],
    estimatedMinutes: 10,
    isExecutable: true,
    summary: 'Eliminate an infinite loop when narrowing the minimum of a rotated sorted array.',
    description:
      'Fix `findMin(nums)` so it returns the minimum element in a strictly increasing rotated sorted array without looping forever.',
    constraints: ['1 <= nums.length <= 10^5', 'All values are unique'],
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2]', output: '0' },
      { input: 'nums = [3, 4, 5, 1, 2]', output: '1' },
    ],
    hints: ['Check how `left` and `right` are updated when comparing `nums[mid]` with `nums[right]`.'],
    bugSummary: 'Assigns `left = mid` instead of `left = mid + 1`, stalling when `right === left + 1`.',
    functionName: 'findMin',
    starterCode: `function findMin(nums) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] > nums[right]) {
      left = mid;
    } else {
      right = mid - 1;
    }
  }
  return nums[left];
}`,
    solutionCode: `function findMin(nums) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] > nums[right]) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }
  return nums[left];
}`,
    testCases: [
      { id: 't1', label: 'Rotated pivot right', args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
      { id: 't2', label: 'Already sorted', args: [[1, 2, 3, 4]], expected: 1 },
      { id: 't3', label: 'Two elements rotated', args: [[2, 1]], expected: 1 },
      { id: 't4', label: 'Single element', args: [[9]], expected: 9 },
    ],
  },
  {
    id: 'curated-koko-mcq',
    title: 'Binary Search on Answer',
    topic: 'binary-search',
    topicName: 'Binary Search',
    difficulty: 'hard',
    format: 'mcq',
    source: 'curated',
    rating: 1900,
    tags: ['binary search', 'optimization'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Identify the complexity of searching over a numeric answer range [1, M].',
    description: 'Calculate total runtime when the feasibility predicate runs in O(n).',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Multiply the number of binary search steps by the cost of each predicate check.'],
    mcq: {
      prompt: 'If a feasibility check takes O(n) time and the monotonic answer range is [1, M], what is the overall time complexity of binary search on the answer?',
      options: ['O(n + log M)', 'O(n log M)', 'O(M log n)', 'O(log(n * M))'],
      correctIndex: 1,
      explanation: 'Binary search performs O(log M) iterations over the answer range [1, M], and each iteration invokes the O(n) feasibility check once, yielding O(n log M).',
    },
  },

  // ========================
  // 6. LINKED LISTS
  // ========================
  {
    id: 'curated-linked-list-reverse-code',
    title: 'Reverse Singly Linked Nodes',
    topic: 'linked-lists',
    topicName: 'Linked Lists',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 950,
    tags: ['linked list', 'pointers'],
    estimatedMinutes: 10,
    isExecutable: true,
    summary: 'Reverse a linked list node structure `{ val, next }` represented as serialized output array.',
    description:
      'Given an array `values`, construct a singly linked list of `{ val, next }` objects, reverse it **in-place** using pointer rewiring, and return the reversed values as an array.',
    constraints: ['0 <= values.length <= 10^4'],
    examples: [{ input: 'values = [1, 2, 3, 4]', output: '[4, 3, 2, 1]' }],
    hints: ['Track `prev`, `curr`, and `next` while rewiring `curr.next = prev`.'],
    functionName: 'reverseLinkedValues',
    starterCode: `function reverseLinkedValues(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = { val: values[i], next: head };
  }

  // Reverse the linked list starting at head
  let prev = null;
  let curr = head;

  const out = [];
  while (prev) {
    out.push(prev.val);
    prev = prev.next;
  }
  return out;
}`,
    solutionCode: `function reverseLinkedValues(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = { val: values[i], next: head };
  }

  let prev = null;
  let curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  const out = [];
  while (prev) {
    out.push(prev.val);
    prev = prev.next;
  }
  return out;
}`,
    testCases: [
      { id: 't1', label: 'Four nodes', args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] },
      { id: 't2', label: 'Single node', args: [[42]], expected: [42] },
      { id: 't3', label: 'Empty list', args: [[]], expected: [] },
    ],
  },
  {
    id: 'curated-floyd-cycle-mcq',
    title: 'Floyd Cycle Detection Space',
    topic: 'linked-lists',
    topicName: 'Linked Lists',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 1000,
    tags: ['linked list', 'two pointers'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Contrast Floyd tortoise-and-hare with a visited hash set.',
    description: 'Recall space complexity advantages of fast and slow pointers.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['How many extra nodes or pointers are allocated?'],
    mcq: {
      prompt: 'What is the auxiliary space complexity of Floyd’s tortoise-and-hare cycle detection algorithm on a linked list of n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      correctIndex: 0,
      explanation: 'Floyd’s algorithm uses only two pointers (slow and fast), requiring O(1) extra space regardless of list length.',
    },
  },
  {
    id: 'curated-lru-debug',
    title: 'Fix LRU Cache Eviction',
    topic: 'linked-lists',
    topicName: 'Linked Lists',
    difficulty: 'hard',
    format: 'debug',
    source: 'curated',
    rating: 1900,
    tags: ['linked list', 'hash map', 'debugging'],
    estimatedMinutes: 14,
    isExecutable: true,
    summary: 'Fix an LRU cache sequence runner that forgets to refresh recency on `get`.',
    description:
      'Execute a list of `[op, key, value?]` operations on an LRU cache of capacity `cap`, returning the array of outputs for every `"get"` operation (`-1` on miss). Fix the recency bug.',
    constraints: ['1 <= cap <= 1000', '1 <= ops.length <= 5000'],
    examples: [
      { input: 'cap = 2, ops = [["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2]]', output: '[1, -1]' },
    ],
    hints: ['JS `Map` preserves insertion order — on `get` and existing-key `put`, delete and re-insert to move to most-recent.'],
    bugSummary: 'Forgets to re-insert key on `get` and evicts wrong key during `put` update.',
    functionName: 'runLRU',
    starterCode: `function runLRU(cap, ops) {
  const map = new Map();
  const outputs = [];

  for (const [op, key, val] of ops) {
    if (op === 'get') {
      if (!map.has(key)) {
        outputs.push(-1);
      } else {
        outputs.push(map.get(key));
      }
    } else if (op === 'put') {
      if (map.size >= cap) {
        const oldest = map.keys().next().value;
        map.delete(oldest);
      }
      map.set(key, val);
    }
  }
  return outputs;
}`,
    solutionCode: `function runLRU(cap, ops) {
  const map = new Map();
  const outputs = [];

  for (const [op, key, val] of ops) {
    if (op === 'get') {
      if (!map.has(key)) {
        outputs.push(-1);
      } else {
        const v = map.get(key);
        map.delete(key);
        map.set(key, v);
        outputs.push(v);
      }
    } else if (op === 'put') {
      if (map.has(key)) {
        map.delete(key);
      } else if (map.size >= cap) {
        const oldest = map.keys().next().value;
        map.delete(oldest);
      }
      map.set(key, val);
    }
  }
  return outputs;
}`,
    testCases: [
      {
        id: 't1',
        label: 'Refresh on get',
        args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 3]]],
        expected: [1, -1, 3],
      },
      {
        id: 't2',
        label: 'Update existing key without evict',
        args: [2, [['put', 1, 10], ['put', 2, 20], ['put', 1, 15], ['get', 2], ['get', 1]]],
        expected: [20, 15],
      },
    ],
  },

  // ========================
  // 7. TREES & BST
  // ========================
  {
    id: 'curated-tree-depth',
    title: 'Maximum Binary Tree Depth',
    topic: 'trees-bst',
    topicName: 'Trees & BST',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 900,
    tags: ['trees', 'dfs'],
    estimatedMinutes: 7,
    isExecutable: true,
    summary: 'Compute the longest root-to-leaf node count of a level-order binary tree array.',
    description:
      'Given a binary tree encoded as a level-order array (where `null` represents a missing node, child of `i` at `2*i+1` and `2*i+2`), return its maximum depth (number of nodes along the longest root-to-leaf path).',
    constraints: ['0 <= tree.length <= 10^4'],
    examples: [{ input: 'tree = [3, 9, 20, null, null, 15, 7]', output: '3' }],
    hints: ['Base case: index >= length or tree[index] === null returns 0.'],
    functionName: 'maxDepth',
    starterCode: `function maxDepth(tree) {
  function dfs(idx) {
    if (idx >= tree.length || tree[idx] === null) return 0;
    
  }
  return dfs(0);
}`,
    solutionCode: `function maxDepth(tree) {
  function dfs(idx) {
    if (idx >= tree.length || tree[idx] === null) return 0;
    return 1 + Math.max(dfs(2 * idx + 1), dfs(2 * idx + 2));
  }
  return dfs(0);
}`,
    testCases: [
      { id: 't1', label: 'Balanced skewed', args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
      { id: 't2', label: 'Single node', args: [[1]], expected: 1 },
      { id: 't3', label: 'Empty tree', args: [[]], expected: 0 },
    ],
  },
  {
    id: 'curated-bst-validate-debug',
    title: 'Fix BST Range Validation',
    topic: 'trees-bst',
    topicName: 'Trees & BST',
    difficulty: 'medium',
    format: 'debug',
    source: 'curated',
    rating: 1450,
    tags: ['bst', 'dfs', 'debugging'],
    estimatedMinutes: 10,
    isExecutable: true,
    summary: 'Fix a BST validator that only checks immediate children instead of ancestor bounds.',
    description:
      'Fix `isValidBST(tree)` for a level-order binary tree array. A classic bug is only comparing `node` with its direct children instead of propagating `(min, max)` bounds.',
    constraints: ['0 <= tree.length <= 10^4'],
    examples: [
      { input: 'tree = [5, 1, 4, null, null, 3, 6]', output: 'false' },
      { input: 'tree = [5, 4, 6, null, null, 3, 7]', output: 'false', explanation: '3 is in the right subtree of 5.' },
    ],
    hints: ['Pass strict lower and upper bounds down to left and right subtrees.'],
    bugSummary: 'Checks only direct children instead of ancestor `(low, high)` bounds.',
    functionName: 'isValidBST',
    starterCode: `function isValidBST(tree) {
  function dfs(idx) {
    if (idx >= tree.length || tree[idx] === null) return true;
    const val = tree[idx];
    const left = 2 * idx + 1;
    const right = 2 * idx + 2;
    if (left < tree.length && tree[left] !== null && tree[left] >= val) return false;
    if (right < tree.length && tree[right] !== null && tree[right] <= val) return false;
    return dfs(left) && dfs(right);
  }
  return dfs(0);
}`,
    solutionCode: `function isValidBST(tree) {
  function dfs(idx, low, high) {
    if (idx >= tree.length || tree[idx] === null) return true;
    const val = tree[idx];
    if (val <= low || val >= high) return false;
    return dfs(2 * idx + 1, low, val) && dfs(2 * idx + 2, val, high);
  }
  return dfs(0, -Infinity, Infinity);
}`,
    testCases: [
      { id: 't1', label: 'Valid BST', args: [[2, 1, 3]], expected: true },
      { id: 't2', label: 'Ancestor violation', args: [[5, 4, 6, null, null, 3, 7]], expected: false },
      { id: 't3', label: 'Direct child violation', args: [[5, 1, 4, null, null, 3, 6]], expected: false },
      { id: 't4', label: 'Duplicate key invalid', args: [[2, 2, 3]], expected: false },
    ],
  },
  {
    id: 'curated-bst-traversal-mcq',
    title: 'Sorted Order Tree Traversal',
    topic: 'trees-bst',
    topicName: 'Trees & BST',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 850,
    tags: ['bst', 'traversal'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Identify which DFS order visits BST keys in ascending sorted order.',
    description: 'Select the canonical traversal yielding non-decreasing output from a BST.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Left subtree keys are smaller, right subtree keys are larger.'],
    mcq: {
      prompt: 'Which depth-first traversal of a valid Binary Search Tree visits all nodes in strictly ascending order?',
      options: ['Pre-order (Root, Left, Right)', 'In-order (Left, Root, Right)', 'Post-order (Left, Right, Root)', 'Level-order BFS'],
      correctIndex: 1,
      explanation: 'In-order traversal processes the entire left subtree (all smaller keys), then the root, then the right subtree (all larger keys).',
    },
  },

  // ========================
  // 8. HEAPS & PRIORITY QUEUE
  // ========================
  {
    id: 'curated-kth-largest',
    title: 'Kth Largest Element',
    topic: 'heaps',
    topicName: 'Heaps & Priority Queue',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1350,
    tags: ['heap', 'sorting'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Maintain a bounded min-heap of size k to find the kth largest value.',
    description:
      'Given an integer array `nums` and an integer `k`, return the `k`-th largest element in sorted order (not the kth distinct element). Bonus: maintain a size-`k` min-heap for O(n log k) performance.',
    constraints: ['1 <= k <= nums.length <= 10^5'],
    examples: [{ input: 'nums = [3, 2, 1, 5, 6, 4], k = 2', output: '5' }],
    hints: ['Push elements onto a min-heap and pop whenever size exceeds k.'],
    functionName: 'findKthLargest',
    starterCode: `function findKthLargest(nums, k) {
  // Implement using a min-heap or O(n log k) selection
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let m = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l] < heap[m]) m = l;
        if (r < heap.length && heap[r] < heap[m]) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  
  return heap[0];
}`,
    solutionCode: `function findKthLargest(nums, k) {
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let m = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l] < heap[m]) m = l;
        if (r < heap.length && heap[r] < heap[m]) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  for (const x of nums) {
    push(x);
    if (heap.length > k) pop();
  }
  return heap[0];
}`,
    testCases: [
      { id: 't1', label: 'Distinct values', args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { id: 't2', label: 'With duplicates', args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
      { id: 't3', label: 'k = 1 max', args: [[-10, -2, -5], 1], expected: -2 },
    ],
  },
  {
    id: 'curated-heapify-mcq',
    title: 'Bottom-Up Build Heap Complexity',
    topic: 'heaps',
    topicName: 'Heaps & Priority Queue',
    difficulty: 'medium',
    format: 'mcq',
    source: 'curated',
    rating: 1400,
    tags: ['heap', 'complexity'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Distinguish Floyd bottom-up heapify from repeated insertions.',
    description: 'Recall the tight asymptotic bound of constructing a binary heap from an unsorted array.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Most nodes sit near the leaves where sift-down travels only 0 to 1 level.'],
    mcq: {
      prompt: 'What is the tight worst-case time complexity of building a binary heap from an unsorted array of n elements using Floyd’s bottom-up sift-down algorithm?',
      options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n sqrt(n))'],
      correctIndex: 0,
      explanation: 'Half the nodes are leaves (0 swaps), a quarter are at height 1 (at most 1 swap), etc. The geometric series sums to <= 2n, giving O(n) total time.',
    },
  },

  // ========================
  // 9. GRAPHS & BFS/DFS
  // ========================
  {
    id: 'curated-num-islands',
    title: 'Count Connected Islands',
    topic: 'graphs',
    topicName: 'Graphs & BFS/DFS',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1350,
    tags: ['graphs', 'dfs', 'bfs'],
    estimatedMinutes: 14,
    isExecutable: true,
    summary: 'Count 4-directionally connected land components in a binary grid.',
    description:
      'Given an `m x n` grid of `1`s (land) and `0`s (water), return the total number of distinct islands connected horizontally or vertically.',
    constraints: ['1 <= m, n <= 300'],
    examples: [
      {
        input: 'grid = [[1,1,0],[1,0,0],[0,0,1]]',
        output: '2',
      },
    ],
    hints: ['Iterate every cell; when you hit unvisited land, increment count and flood-fill its component.'],
    functionName: 'numIslands',
    starterCode: `function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  return count;
}`,
    solutionCode: `function numIslands(grid) {
  const g = grid.map((row) => row.slice());
  const rows = g.length;
  const cols = g[0].length;
  let count = 0;

  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] === 0) return;
    g[r][c] = 0;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 1) {
        count++;
        dfs(r, c);
      }
    }
  }
  return count;
}`,
    testCases: [
      { id: 't1', label: 'Two islands', args: [[[1, 1, 0], [1, 0, 0], [0, 0, 1]]], expected: 2 },
      { id: 't2', label: 'Single snake island', args: [[[1, 1, 1], [0, 0, 1], [1, 1, 1]]], expected: 1 },
      { id: 't3', label: 'All water', args: [[[0, 0], [0, 0]]], expected: 0 },
    ],
  },
  {
    id: 'curated-bfs-shortest-debug',
    title: 'Fix BFS Shortest Path',
    topic: 'graphs',
    topicName: 'Graphs & BFS/DFS',
    difficulty: 'medium',
    format: 'debug',
    source: 'curated',
    rating: 1500,
    tags: ['bfs', 'graphs', 'debugging'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Fix an unweighted shortest-path BFS missing distance tracking and visited marking.',
    description:
      'Given an adjacency list `adj` for nodes `0..n-1`, return the minimum number of edges from `start` to `target`, or `-1` if unreachable.',
    constraints: ['1 <= n <= 10^4'],
    examples: [{ input: 'adj = [[1,2],[3],[3],[]], start = 0, target = 3', output: '2' }],
    hints: ['Mark neighbors visited when **enqueueing**, not when dequeueing, and store `[node, dist]` pairs.'],
    bugSummary: 'Returns edge-exploration count instead of BFS depth and allows duplicate enqueues.',
    functionName: 'shortestPathEdges',
    starterCode: `function shortestPathEdges(adj, start, target) {
  const queue = [start];
  const visited = new Set();
  let steps = 0;

  while (queue.length > 0) {
    const node = queue.shift();
    if (node === target) return steps;
    visited.add(node);
    steps++;
    for (const nei of adj[node]) {
      if (!visited.has(nei)) {
        queue.push(nei);
      }
    }
  }
  return -1;
}`,
    solutionCode: `function shortestPathEdges(adj, start, target) {
  const queue = [[start, 0]];
  const visited = new Set([start]);

  while (queue.length > 0) {
    const [node, dist] = queue.shift();
    if (node === target) return dist;
    for (const nei of adj[node]) {
      if (!visited.has(nei)) {
        visited.add(nei);
        queue.push([nei, dist + 1]);
      }
    }
  }
  return -1;
}`,
    testCases: [
      { id: 't1', label: 'Diamond graph', args: [[[1, 2], [3], [3], []], 0, 3], expected: 2 },
      { id: 't2', label: 'Start equals target', args: [[[1], []], 0, 0], expected: 0 },
      { id: 't3', label: 'Disconnected target', args: [[[1], [0], [3], []], 0, 3], expected: -1 },
    ],
  },
  {
    id: 'curated-dijkstra-mcq',
    title: 'Dijkstra Negative Edge Failure',
    topic: 'graphs',
    topicName: 'Graphs & BFS/DFS',
    difficulty: 'hard',
    format: 'mcq',
    source: 'curated',
    rating: 1900,
    tags: ['dijkstra', 'shortest paths'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Identify which shortest-path algorithm safely handles negative edge weights.',
    description: 'Choose the right graph algorithm when negative edge weights exist.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Think about greedy finalization vs. repeated relaxation.'],
    mcq: {
      prompt: 'Which algorithm computes single-source shortest paths accurately when a directed graph contains negative edge weights (and detects negative cycles)?',
      options: ['Standard Dijkstra with Min-Heap', 'Bellman-Ford', 'Breadth-First Search', 'Kruskal MST'],
      correctIndex: 1,
      explanation: 'Bellman-Ford relaxes all edges |V|-1 times and detects negative-weight cycles on the |V|-th pass. Dijkstra assumes finalized distances cannot decrease later.',
    },
  },

  // ========================
  // 10. DYNAMIC PROGRAMMING
  // ========================
  {
    id: 'curated-coin-change',
    title: 'Minimum Coin Change',
    topic: 'dynamic-programming',
    topicName: 'Dynamic Programming',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1500,
    tags: ['dp', 'knapsack'],
    estimatedMinutes: 14,
    isExecutable: true,
    summary: 'Compute the fewest coins required to reach a target amount using bottom-up DP.',
    description:
      'Given coin denominations `coins` and a total `amount`, return the fewest number of coins needed to make up that amount. If no combination works, return `-1`.',
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    examples: [
      { input: 'coins = [1, 2, 5], amount = 11', output: '3', explanation: '5 + 5 + 1 = 11.' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    hints: ['Initialize dp[0] = 0 and all other entries to Infinity.'],
    complexityTarget: { time: 'O(amount * coins)', space: 'O(amount)' },
    functionName: 'coinChange',
    starterCode: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    solutionCode: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (a - c >= 0) {
        dp[a] = Math.min(dp[a], dp[a - c] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    testCases: [
      { id: 't1', label: 'Standard coins', args: [[1, 2, 5], 11], expected: 3 },
      { id: 't2', label: 'Impossible target', args: [[2], 3], expected: -1 },
      { id: 't3', label: 'Zero amount', args: [[1, 2], 0], expected: 0 },
      { id: 't4', label: 'Non-greedy optimal', args: [[1, 3, 4], 6], expected: 2 },
    ],
  },
  {
    id: 'curated-house-robber-debug',
    title: 'Fix House Robber Recurrence',
    topic: 'dynamic-programming',
    topicName: 'Dynamic Programming',
    difficulty: 'easy',
    format: 'debug',
    source: 'curated',
    rating: 1100,
    tags: ['dp', 'debugging'],
    estimatedMinutes: 9,
    isExecutable: true,
    summary: 'Repair the state transition in a classic O(1)-space non-adjacent sum DP.',
    description:
      'Fix `rob(nums)` so it returns the maximum sum obtainable without picking two adjacent elements.',
    constraints: ['0 <= nums.length <= 10^4'],
    examples: [
      { input: 'nums = [2, 7, 9, 3, 1]', output: '12', explanation: '2 + 9 + 1 = 12.' },
    ],
    hints: ['Save the candidate `Math.max(prev1, prev2 + x)` before overwriting `prev2`.'],
    bugSummary: 'Updates `prev1` before shifting `prev2` to the old `prev1`, double-counting adjacent houses.',
    functionName: 'rob',
    starterCode: `function rob(nums) {
  let prev2 = 0;
  let prev1 = 0;

  for (const x of nums) {
    prev1 = Math.max(prev1, prev2 + x);
    prev2 = prev1;
  }
  return prev1;
}`,
    solutionCode: `function rob(nums) {
  let prev2 = 0;
  let prev1 = 0;

  for (const x of nums) {
    const next = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = next;
  }
  return prev1;
}`,
    testCases: [
      { id: 't1', label: 'Five houses', args: [[2, 7, 9, 3, 1]], expected: 12 },
      { id: 't2', label: 'Skip two', args: [[2, 1, 1, 2]], expected: 4 },
      { id: 't3', label: 'Empty input', args: [[]], expected: 0 },
    ],
  },
  {
    id: 'curated-knapsack-mcq',
    title: '0/1 Knapsack Iteration Order',
    topic: 'dynamic-programming',
    topicName: 'Dynamic Programming',
    difficulty: 'hard',
    format: 'mcq',
    source: 'curated',
    rating: 1950,
    tags: ['dp', 'knapsack'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Explain why 1D 0/1 knapsack iterates capacity backward.',
    description: 'Understand the transition dependency separating 0/1 from unbounded knapsack.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Forward iteration reuses the updated value from the current item row.'],
    mcq: {
      prompt: 'When optimizing 0/1 Knapsack down to a single 1D array dp[w], why must the inner loop over capacity w run from W down to weight[i]?',
      options: [
        'To guarantee each item is used at most once instead of becoming unbounded',
        'To avoid negative array indexing in languages without bounds checks',
        'To ensure sorting of weights is preserved across iterations',
        'To reduce the time complexity from O(nW) to O(n log W)',
      ],
      correctIndex: 0,
      explanation: 'Iterating backward ensures dp[w - weight[i]] still reflects the previous item row (i - 1). Iterating forward would allow selecting item i multiple times.',
    },
  },

  // ========================
  // 11. GREEDY ALGORITHMS
  // ========================
  {
    id: 'curated-merge-intervals',
    title: 'Merge Overlapping Intervals',
    topic: 'greedy',
    topicName: 'Greedy Algorithms',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1300,
    tags: ['greedy', 'intervals', 'sorting'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Sort intervals by start time and merge overlapping ranges in one sweep.',
    description:
      'Given an array of intervals `[[start, end], ...]`, merge all overlapping intervals and return the sorted non-overlapping list.',
    constraints: ['0 <= intervals.length <= 10^4'],
    examples: [{ input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' }],
    hints: ['Clone and sort by `a[0] - b[0]`, then merge whenever `curr[0] <= last[1]`.'],
    functionName: 'mergeIntervals',
    starterCode: `function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals.map((x) => x.slice()).sort((a, b) => a[0] - b[0]);
  const out = [sorted[0]];

  return out;
}`,
    solutionCode: `function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals.map((x) => x.slice()).sort((a, b) => a[0] - b[0]);
  const out = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = out[out.length - 1];
    if (sorted[i][0] <= last[1]) {
      last[1] = Math.max(last[1], sorted[i][1]);
    } else {
      out.push(sorted[i]);
    }
  }
  return out;
}`,
    testCases: [
      { id: 't1', label: 'Standard overlap', args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { id: 't2', label: 'Touching endpoints', args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { id: 't3', label: 'Contained interval', args: [[[1, 10], [2, 5]]], expected: [[1, 10]] },
    ],
  },
  {
    id: 'curated-activity-mcq',
    title: 'Activity Selection Sort Key',
    topic: 'greedy',
    topicName: 'Greedy Algorithms',
    difficulty: 'easy',
    format: 'mcq',
    source: 'curated',
    rating: 1000,
    tags: ['greedy', 'intervals'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Identify the optimal greedy criterion for maximum non-overlapping meetings.',
    description: 'Select the sort order that provably maximizes scheduled activities.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Freeing the room as early as possible leaves the largest remaining suffix.'],
    mcq: {
      prompt: 'To maximize the number of non-overlapping intervals selected from a set, which greedy sorting criterion is provably optimal?',
      options: ['Earliest start time', 'Shortest duration', 'Earliest finish time', 'Fewest total overlaps'],
      correctIndex: 2,
      explanation: 'Always picking the compatible interval that finishes earliest maximizes the remaining time available for subsequent intervals (exchange argument).',
    },
  },

  // ========================
  // 12. BACKTRACKING
  // ========================
  {
    id: 'curated-subsets-code',
    title: 'Generate All Subsets',
    topic: 'backtracking',
    topicName: 'Backtracking',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1350,
    tags: ['backtracking', 'recursion'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Generate the power set of distinct integers via choose-explore-undo recursion.',
    description:
      'Given an array of distinct integers `nums`, return the total number of subsets generated via backtracking, OR return all subsets sorted by length then lexicographically.',
    constraints: ['0 <= nums.length <= 10'],
    examples: [{ input: 'nums = [1, 2]', output: '[[], [1], [2], [1, 2]]' }],
    hints: ['Return `res` sorted by `(a, b) => a.length - b.length` after DFS.'],
    functionName: 'subsets',
    starterCode: `function subsets(nums) {
  const res = [];
  const path = [];

  function dfs(start) {
    res.push(path.slice());
    
  }

  dfs(0);
  return res.sort((a, b) => a.length - b.length || JSON.stringify(a).localeCompare(JSON.stringify(b)));
}`,
    solutionCode: `function subsets(nums) {
  const res = [];
  const path = [];

  function dfs(start) {
    res.push(path.slice());
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }

  dfs(0);
  return res.sort((a, b) => a.length - b.length || JSON.stringify(a).localeCompare(JSON.stringify(b)));
}`,
    testCases: [
      { id: 't1', label: 'Two elements', args: [[1, 2]], expected: [[], [1], [2], [1, 2]] },
      { id: 't2', label: 'Empty input', args: [[]], expected: [[]] },
    ],
  },
  {
    id: 'curated-backtracking-mcq',
    title: 'N-Queens Pruning Complexity',
    topic: 'backtracking',
    topicName: 'Backtracking',
    difficulty: 'hard',
    format: 'mcq',
    source: 'curated',
    rating: 1900,
    tags: ['backtracking', 'bitmasks'],
    estimatedMinutes: 4,
    isExecutable: true,
    summary: 'Identify how diagonals are indexed in O(1) during N-Queens search.',
    description: 'Select the invariant identifying cells on the same primary and anti-diagonal.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['Moving down-right increments both row and col by 1.'],
    mcq: {
      prompt: 'In N-Queens backtracking, which pair of keys uniquely identifies the two diagonals passing through cell (r, c)?',
      options: ['(r * c) and (r / c)', '(r - c) and (r + c)', '(r % n) and (c % n)', '(r ^ c) and (r & c)'],
      correctIndex: 1,
      explanation: 'Along any main diagonal (↘), r - c is constant. Along any anti-diagonal (↙), r + c is constant. Both allow O(1) conflict checks.',
    },
  },

  // ========================
  // 13. BIT MANIPULATION & MATH
  // ========================
  {
    id: 'curated-single-number',
    title: 'Find Unique Element with XOR',
    topic: 'bit-math',
    topicName: 'Bit Manipulation & Math',
    difficulty: 'easy',
    format: 'code',
    source: 'curated',
    rating: 850,
    tags: ['bit manipulation', 'xor'],
    estimatedMinutes: 6,
    isExecutable: true,
    summary: 'Identify the single non-duplicated integer in O(n) time and O(1) space.',
    description:
      'Every element in `nums` appears twice except for one. Find that single element in linear time with constant extra space.',
    constraints: ['1 <= nums.length <= 10^5'],
    examples: [{ input: 'nums = [4, 1, 2, 1, 2]', output: '4' }],
    hints: ['`a ^ a === 0` and `a ^ 0 === a`.'],
    functionName: 'singleNumber',
    starterCode: `function singleNumber(nums) {
  let acc = 0;
  
  return acc;
}`,
    solutionCode: `function singleNumber(nums) {
  let acc = 0;
  for (const x of nums) acc ^= x;
  return acc;
}`,
    testCases: [
      { id: 't1', label: 'Standard mix', args: [[4, 1, 2, 1, 2]], expected: 4 },
      { id: 't2', label: 'Single value', args: [[99]], expected: 99 },
      { id: 't3', label: 'Negatives', args: [[-3, 7, -3]], expected: 7 },
    ],
  },
  {
    id: 'curated-power-two-debug',
    title: 'Fix Bitmask Power-of-Two Check',
    topic: 'bit-math',
    topicName: 'Bit Manipulation & Math',
    difficulty: 'easy',
    format: 'debug',
    source: 'curated',
    rating: 900,
    tags: ['bitmasks', 'debugging'],
    estimatedMinutes: 6,
    isExecutable: true,
    summary: 'Fix edge-case failure for zero and negative numbers in a power-of-two test.',
    description: 'Repair `isPowerOfTwo(n)` so it returns `true` strictly for positive powers of two (1, 2, 4, 8, ...).',
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    examples: [
      { input: 'n = 16', output: 'true' },
      { input: 'n = 0', output: 'false' },
    ],
    hints: ['`0 & -1 === 0` is a classic false positive!'],
    bugSummary: 'Missing `n > 0` guard and wrong bitwise operator (`|` instead of `&`).',
    functionName: 'isPowerOfTwo',
    starterCode: `function isPowerOfTwo(n) {
  return (n | (n - 1)) === 0;
}`,
    solutionCode: `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}`,
    testCases: [
      { id: 't1', label: '16 is power of 2', args: [16], expected: true },
      { id: 't2', label: '1 is 2^0', args: [1], expected: true },
      { id: 't3', label: '0 is false', args: [0], expected: false },
      { id: 't4', label: '-8 is false', args: [-8], expected: false },
      { id: 't5', label: '12 is false', args: [12], expected: false },
    ],
  },

  // ========================
  // 14. TRIE & UNION-FIND
  // ========================
  {
    id: 'curated-union-find-components',
    title: 'Count Connected Components',
    topic: 'trie-dsu',
    topicName: 'Trie & Union-Find',
    difficulty: 'medium',
    format: 'code',
    source: 'curated',
    rating: 1450,
    tags: ['dsu', 'union find', 'graphs'],
    estimatedMinutes: 12,
    isExecutable: true,
    summary: 'Track disjoint sets with path compression across an undirected edge list.',
    description:
      'Given `n` labeled nodes `0..n-1` and a list of undirected `edges`, return the number of connected components using Union-Find (DSU).',
    constraints: ['1 <= n <= 10^4'],
    examples: [{ input: 'n = 5, edges = [[0,1],[1,2],[3,4]]', output: '2' }],
    hints: ['Start with `components = n` and decrement whenever `union(u, v)` merges two distinct roots.'],
    functionName: 'countComponents',
    starterCode: `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  let components = n;

  const find = (x) => {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };

  return components;
}`,
    solutionCode: `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  let components = n;

  const find = (x) => {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };

  for (const [u, v] of edges) {
    const ru = find(u);
    const rv = find(v);
    if (ru !== rv) {
      parent[ru] = rv;
      components--;
    }
  }
  return components;
}`,
    testCases: [
      { id: 't1', label: 'Two components', args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
      { id: 't2', label: 'Cycle does not merge twice', args: [4, [[0, 1], [1, 2], [2, 0]]], expected: 2 },
      { id: 't3', label: 'No edges', args: [4, []], expected: 4 },
    ],
  },
  {
    id: 'curated-dsu-mcq',
    title: 'DSU Path Compression Bound',
    topic: 'trie-dsu',
    topicName: 'Trie & Union-Find',
    difficulty: 'hard',
    format: 'mcq',
    source: 'curated',
    rating: 1950,
    tags: ['dsu', 'complexity'],
    estimatedMinutes: 3,
    isExecutable: true,
    summary: 'Identify the amortized complexity of Union-Find with both optimizations.',
    description: 'Recall the classic inverse-Ackermann bound.',
    constraints: ['Single best answer'],
    examples: [],
    hints: ['It grows even slower than log*(n).'],
    mcq: {
      prompt: 'What is the amortized time complexity per operation for Union-Find when both union by rank/size and path compression are applied?',
      options: ['O(alpha(n)) — inverse Ackermann', 'O(log n)', 'O(sqrt(n))', 'O(n)'],
      correctIndex: 0,
      explanation: 'Combining union by rank/size with path compression achieves O(α(n)) amortized time per operation, where α(n) <= 4 for all practical input sizes.',
    },
  },
];
